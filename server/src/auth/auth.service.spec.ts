import {
  BadRequestException,
  UnauthorizedException,
  ServiceUnavailableException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const password = 'Correct-Horse-9!';
  const hash = bcrypt.hashSync(password, 4);

  const user = {
    id: 'u1',
    name: 'Admin',
    email: 'a@b.co',
    role: 'ADMIN',
    passwordHash: hash,
    tokenVersion: 0,
  };

  const users: any = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    updatePasswordHash: jest.fn(),
    findPasswordResetOtp: jest.fn(),
    savePasswordResetOtp: jest.fn(),
    incrementPasswordResetAttempts: jest.fn(),
    deletePasswordResetOtp: jest.fn(),
    completePasswordReset: jest.fn(),
  };

  const jwt: any = {
    signAsync: jest.fn().mockResolvedValue('token'),
  };

  const service = new AuthService(users, jwt);

  let savedOtp: any;
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();

    process.env.PASSWORD_RESET_EMAIL = 'nikoedu24@gmail.com';
    process.env.PASSWORD_RESET_OTP_SECRET = 'test-secret-that-is-at-least-32-characters-long';
    process.env.RESEND_API_KEY = 'test-resend-key';
    process.env.EMAIL_FROM = 'Jakababa Auto Garage <onboarding@resend.dev>';

    savedOtp = null;

    users.findByEmail.mockResolvedValue(user);
    users.findById.mockResolvedValue(user);
    users.completePasswordReset.mockResolvedValue(true);

    users.savePasswordResetOtp.mockImplementation(
      async (userId: string, otpHash: string, expiresAt: Date) => {
        savedOtp = {
          userId,
          otpHash,
          expiresAt,
          attempts: 0,
          createdAt: new Date(),
        };
        return savedOtp;
      },
    );

    users.findPasswordResetOtp.mockImplementation(async () => savedOtp);

    users.incrementPasswordResetAttempts.mockImplementation(async () => {
      savedOtp.attempts += 1;
      return savedOtp;
    });

    users.deletePasswordResetOtp.mockImplementation(async () => {
      savedOtp = null;
      return { count: 1 };
    });

    fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue({ ok: true } as Response);
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it('logs in with a valid password and returns no password hash', async () => {
    const result = await service.login(user.email, password);

    expect(result.accessToken).toBe('token');
    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      role: user.role,
      ver: user.tokenVersion,
    });
    expect(JSON.stringify(result)).not.toContain('passwordHash');
  });

  it('rejects wrong passwords and unknown emails', async () => {
    await expect(
      service.login(user.email, 'wrong-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    users.findByEmail.mockResolvedValue(null);

    await expect(
      service.login('unknown@example.com', 'wrong-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('changes password only with the correct current password', async () => {
    await expect(
      service.changePassword(user.id, 'wrong', 'New-Password-1!'),
    ).rejects.toBeInstanceOf(BadRequestException);

    await service.changePassword(
      user.id,
      password,
      'New-Password-1!',
    );

    const storedHash = users.updatePasswordHash.mock.calls[0][1];

    expect(storedHash).not.toContain('New-Password-1!');
    expect(await bcrypt.compare('New-Password-1!', storedHash)).toBe(true);
  });

  it('sends a six-digit OTP and stores only its hash', async () => {
    const result = await service.requestPasswordOtp(user.email);

    expect(result.message).toContain('If the account is eligible');
    expect(savedOtp).not.toBeNull();
    expect(savedOtp.otpHash).toMatch(/^[a-f0-9]{64}$/);
    expect(savedOtp.expiresAt.getTime()).toBeGreaterThan(Date.now());

    const requestBody = JSON.parse(fetchSpy.mock.calls[0][1].body);
    const match = requestBody.text.match(/code is (\d{6})/);

    expect(match).not.toBeNull();
    expect(savedOtp.otpHash).not.toBe(match[1]);
    expect(requestBody.to).toEqual(['nikoedu24@gmail.com']);
  });

  it('does not send another OTP during the cooldown', async () => {
    savedOtp = {
      userId: user.id,
      otpHash: 'existing-hash',
      expiresAt: new Date(Date.now() + 600000),
      attempts: 0,
      createdAt: new Date(),
    };

    await service.requestPasswordOtp(user.email);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(users.savePasswordResetOtp).not.toHaveBeenCalled();
  });

  it('rejects an incorrect OTP and increments attempts', async () => {
    await service.requestPasswordOtp(user.email);

    await expect(
      service.resetPassword(user.email, '000000', 'New-Password-1!'),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(users.incrementPasswordResetAttempts).toHaveBeenCalledWith(user.id);
  });

  it('rejects an expired OTP and deletes its record', async () => {
    savedOtp = {
      userId: user.id,
      otpHash: 'expired-hash',
      expiresAt: new Date(Date.now() - 1000),
      attempts: 0,
      createdAt: new Date(Date.now() - 700000),
    };

    await expect(
      service.resetPassword(user.email, '123456', 'New-Password-1!'),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(users.deletePasswordResetOtp).toHaveBeenCalledWith(user.id);
  });

  it('deletes an OTP after the maximum number of attempts', async () => {
    savedOtp = {
      userId: user.id,
      otpHash: 'existing-hash',
      expiresAt: new Date(Date.now() + 600000),
      attempts: 5,
      createdAt: new Date(),
    };

    await expect(
      service.resetPassword(user.email, '123456', 'New-Password-1!'),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(users.deletePasswordResetOtp).toHaveBeenCalledWith(user.id);
  });

  it('resets the password with a valid OTP and removes the OTP record', async () => {
    await service.requestPasswordOtp(user.email);

    const requestBody = JSON.parse(fetchSpy.mock.calls[0][1].body);
    const otp = requestBody.text.match(/code is (\d{6})/)[1];

    const result = await service.resetPassword(
      user.email,
      otp,
      'New-Password-1!',
    );

    expect(result.message).toContain('Password reset successfully');
    expect(users.completePasswordReset).toHaveBeenCalledTimes(1);

    const newHash = users.completePasswordReset.mock.calls[0][1];

    expect(await bcrypt.compare('New-Password-1!', newHash)).toBe(true);
    expect(newHash).not.toBe('New-Password-1!');
  });

  it('does not reveal whether an email belongs to an administrator', async () => {
    users.findByEmail.mockResolvedValue(null);

    const result = await service.requestPasswordOtp('unknown@example.com');

    expect(result.message).toContain('If the account is eligible');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('handles an email provider failure without retaining the OTP', async () => {
    fetchSpy.mockRejectedValueOnce(new Error('Provider unavailable'));

    await expect(
      service.requestPasswordOtp(user.email),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);

    expect(users.deletePasswordResetOtp).toHaveBeenCalledWith(user.id);
    expect(savedOtp).toBeNull();
  });
});
