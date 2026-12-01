import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { paginated } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnquiryDto, EnquiryQuery } from './dto';

@Injectable()
export class EnquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEnquiryDto) {
    const e = await this.prisma.enquiry.create({
      data: { name: dto.name, email: dto.email.toLowerCase(), phone: dto.phone, subject: dto.subject, message: dto.message },
    });
    return { id: e.id, message: 'Thank you — your message has been sent to the garage.' };
  }

  async list(q: EnquiryQuery) {
    const where: Prisma.EnquiryWhereInput = {};
    if (q.isRead !== undefined) where.isRead = q.isRead;
    if (q.search) {
      where.OR = [
        { name: { contains: q.search, mode: 'insensitive' } },
        { email: { contains: q.search, mode: 'insensitive' } },
        { subject: { contains: q.search, mode: 'insensitive' } },
        { message: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await this.prisma.$transaction([
      this.prisma.enquiry.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
      this.prisma.enquiry.count({ where }),
    ]);
    return paginated(items, total, q);
  }

  async findOne(id: string) {
    const e = await this.prisma.enquiry.findUnique({ where: { id } });
    if (!e) throw new NotFoundException('Enquiry not found.');
    return e;
  }

  async markRead(id: string) {
    await this.findOne(id);
    return this.prisma.enquiry.update({ where: { id }, data: { isRead: true } });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.enquiry.delete({ where: { id } });
    return { deleted: true };
  }
}
