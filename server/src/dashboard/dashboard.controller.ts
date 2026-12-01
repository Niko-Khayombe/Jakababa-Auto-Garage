import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/admin.decorator';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Admin · Dashboard')
@AdminOnly()
@Controller('admin/dashboard')
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async overview() {
    const [total, pending, confirmed, inProgress, completed, enquiries, unreadEnquiries, activeServices, recentAppointments, recentEnquiries] =
      await this.prisma.$transaction([
        this.prisma.appointment.count(),
        this.prisma.appointment.count({ where: { status: 'PENDING' } }),
        this.prisma.appointment.count({ where: { status: 'CONFIRMED' } }),
        this.prisma.appointment.count({ where: { status: 'IN_PROGRESS' } }),
        this.prisma.appointment.count({ where: { status: 'COMPLETED' } }),
        this.prisma.enquiry.count(),
        this.prisma.enquiry.count({ where: { isRead: false } }),
        this.prisma.service.count({ where: { isActive: true } }),
        this.prisma.appointment.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
        this.prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      ]);
    return {
      stats: { totalAppointments: total, pending, confirmed, inProgress, completed, totalEnquiries: enquiries, unreadEnquiries, activeServices },
      recentAppointments,
      recentEnquiries,
    };
  }
}
