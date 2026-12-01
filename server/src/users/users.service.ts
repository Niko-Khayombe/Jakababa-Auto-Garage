import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  updatePasswordHash(id: string, passwordHash: string) {
    return this.prisma.user.update({
      where: { id },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
    });
  }

  findPasswordResetOtp(userId: string) {
    return this.prisma.passwordResetOtp.findUnique({
      where: { userId },
    });
  }

  savePasswordResetOtp(userId: string, otpHash: string, expiresAt: Date) {
    return this.prisma.passwordResetOtp.upsert({
      where: { userId },
      create: { userId, otpHash, expiresAt },
      update: {
        otpHash,
        expiresAt,
        attempts: 0,
        createdAt: new Date(),
      },
    });
  }

  incrementPasswordResetAttempts(userId: string) {
    return this.prisma.passwordResetOtp.update({
      where: { userId },
      data: { attempts: { increment: 1 } },
    });
  }

  deletePasswordResetOtp(userId: string) {
    return this.prisma.passwordResetOtp.deleteMany({
      where: { userId },
    });
  }

  async completePasswordReset(
    userId: string,
    passwordHash: string,
    otpHash: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordResetOtp.deleteMany({
        where: {
          userId,
          otpHash,
          expiresAt: { gt: new Date() },
          attempts: { lt: 5 },
        },
      });

      if (consumed.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: { id: userId },
        data: {
          passwordHash,
          tokenVersion: { increment: 1 },
        },
      });

      return true;
    });
  }
}
