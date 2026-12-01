import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHmac, randomInt, timingSafeEqual } from 'crypto';
import { UsersService } from '../users/users.service';

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);
const OTP_LIFETIME_MS = 10 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

const GENERIC_OTP_MESSAGE =
  'If the account is eligible, a verification code has been sent to the configured recovery email.';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !ok) {
      throw new UnauthorizedException('Incorrect email or password.');
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
      ver: user.tokenVersion ?? 0,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async me(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException();

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException();

    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new BadRequestException('Current password is incorrect.');
    }

    if (currentPassword === newPassword) {
      throw new BadRequestException(
        'Choose a password different from the current one.',
      );
    }

    await this.users.updatePasswordHash(
      userId,
      await bcrypt.hash(newPassword, 12),
    );

    return { message: 'Password updated. Please log in again.' };
  }

  private otpSecret(): string {
    const secret = process.env.PASSWORD_RESET_OTP_SECRET;
    if (!secret || secret.length < 32) {
      throw new ServiceUnavailableException(
        'Password recovery is not configured.',
      );
    }
    return secret;
  }

  private hashOtp(userId: string, otp: string): string {
    return createHmac('sha256', this.otpSecret())
      .update(`${userId}:${otp}`)
      .digest('hex');
  }

  private async sendOtpEmail(otp: string): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    const recipient = process.env.PASSWORD_RESET_EMAIL;

    if (!apiKey || !from || !recipient) {
      throw new ServiceUnavailableException(
        'Password recovery email is not configured.',
      );
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        subject: 'Jakababa Auto Garage — Password reset code',
        text: `Your password reset code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#222">
            <h2>Jakababa Auto Garage</h2>
            <p>Use this verification code to reset your administrator password:</p>
            <p style="font-size:32px;font-weight:bold;letter-spacing:8px">${otp}</p>
            <p>This code expires in 10 minutes and can only be used once.</p>
            <p>If you did not request this reset, you can safely ignore this email.</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      // Do not log the code, API key, or email-provider response.
      throw new ServiceUnavailableException(
        'Unable to send the recovery email. Please try again later.',
      );
    }
  }

  async requestPasswordOtp(email: string) {
    const user = await this.users.findByEmail(email);

    // Only administrator accounts can use this recovery flow.
    if (!user || user.role !== 'ADMIN') {
      return { message: GENERIC_OTP_MESSAGE };
    }

    const existing = await this.users.findPasswordResetOtp(user.id);
    const now = Date.now();

    if (
      existing &&
      now - existing.createdAt.getTime() < OTP_COOLDOWN_MS
    ) {
      return { message: GENERIC_OTP_MESSAGE };
    }

    const otp = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const expiresAt = new Date(now + OTP_LIFETIME_MS);
    const otpHash = this.hashOtp(user.id, otp);

    await this.users.savePasswordResetOtp(user.id, otpHash, expiresAt);

    try {
      await this.sendOtpEmail(otp);
    } catch {
      await this.users.deletePasswordResetOtp(user.id);
      throw new ServiceUnavailableException(
        'Unable to send the recovery email. Please try again later.',
      );
    }

    return { message: GENERIC_OTP_MESSAGE };
  }

  async resetPassword(email: string, otp: string, newPassword: string) {
    const user = await this.users.findByEmail(email);

    if (!user || user.role !== 'ADMIN') {
      throw new BadRequestException('Invalid or expired verification code.');
    }

    const record = await this.users.findPasswordResetOtp(user.id);

    if (!record) {
      throw new BadRequestException('Invalid or expired verification code.');
    }

    if (
      record.expiresAt.getTime() <= Date.now() ||
      record.attempts >= OTP_MAX_ATTEMPTS
    ) {
      await this.users.deletePasswordResetOtp(user.id);
      throw new BadRequestException('Invalid or expired verification code.');
    }

    const expected = Buffer.from(record.otpHash, 'hex');
    const supplied = Buffer.from(this.hashOtp(user.id, otp), 'hex');

    if (
      expected.length !== supplied.length ||
      !timingSafeEqual(expected, supplied)
    ) {
      const updated = await this.users.incrementPasswordResetAttempts(user.id);

      if (updated.attempts >= OTP_MAX_ATTEMPTS) {
        await this.users.deletePasswordResetOtp(user.id);
      }

      throw new BadRequestException('Invalid or expired verification code.');
    }

    if (await bcrypt.compare(newPassword, user.passwordHash)) {
      throw new BadRequestException(
        'Choose a password different from the current one.',
      );
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
        const completed = await this.users.completePasswordReset(
      user.id,
      passwordHash,
      record.otpHash,
    );

    if (!completed) {
      throw new BadRequestException('Invalid or expired verification code.');
    }

    return {
      message: 'Password reset successfully. Please log in with your new password.',
    };
  }
}
