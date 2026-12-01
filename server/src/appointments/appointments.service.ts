import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AppointmentStatus, Prisma } from '../generated/prisma/client';
import { paginated } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';
import { AppointmentQuery, CreateAppointmentDto } from './dto';

export const STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

/** Today's date (YYYY-MM-DD) in Nairobi, so "past date" checks match the garage's calendar. */
export function todayInNairobi(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function assertValidFutureDate(dateStr: string, now = new Date()): Date {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== dateStr) {
    throw new BadRequestException('preferredDate is not a real calendar date.');
  }
  if (dateStr < todayInNairobi(now)) throw new BadRequestException('preferredDate cannot be in the past.');
  return d;
}

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto) {
    const preferredDate = assertValidFutureDate(dto.preferredDate);
    const service = await this.prisma.service.findFirst({ where: { id: dto.serviceId, isActive: true } });
    if (!service) throw new BadRequestException('The selected service is not available.');
    const appt = await this.prisma.appointment.create({
      data: {
        customerName: dto.customerName, phone: dto.phone, email: dto.email,
        vehicleMake: dto.vehicleMake, vehicleModel: dto.vehicleModel,
        registrationNumber: dto.registrationNumber?.toUpperCase(),
        serviceId: service.id, serviceName: service.name,
        preferredDate, preferredTime: dto.preferredTime,
        description: dto.description, notes: dto.notes,
      },
    });
    return {
      id: appt.id,
      status: appt.status,
      message: 'Your appointment request has been received. It is not confirmed yet — the garage will contact you to confirm.',
    };
  }

  async list(q: AppointmentQuery) {
    const where: Prisma.AppointmentWhereInput = {};
    if (q.status) where.status = q.status;
    if (q.date) where.preferredDate = new Date(`${q.date}T00:00:00.000Z`);
    if (q.search) {
      const s = q.search;
      where.OR = [
        { customerName: { contains: s, mode: 'insensitive' } },
        { phone: { contains: s } },
        { vehicleMake: { contains: s, mode: 'insensitive' } },
        { vehicleModel: { contains: s, mode: 'insensitive' } },
        { registrationNumber: { contains: s, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({
        where, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize,
      }),
      this.prisma.appointment.count({ where }),
    ]);
    return paginated(items, total, q);
  }

  async findOne(id: string) {
    const a = await this.prisma.appointment.findUnique({ where: { id }, include: { service: { select: { id: true, name: true, slug: true } } } });
    if (!a) throw new NotFoundException('Appointment not found.');
    return a;
  }

  async updateStatus(id: string, status: AppointmentStatus) {
    const current = await this.prisma.appointment.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Appointment not found.');
    if (!STATUS_TRANSITIONS[current.status].includes(status)) {
      throw new BadRequestException(`Cannot change an appointment from ${current.status} to ${status}.`);
    }
    return this.prisma.appointment.update({ where: { id }, data: { status } });
  }

  async remove(id: string) {
    const current = await this.prisma.appointment.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Appointment not found.');
    await this.prisma.appointment.delete({ where: { id } });
    return { deleted: true };
  }
}
