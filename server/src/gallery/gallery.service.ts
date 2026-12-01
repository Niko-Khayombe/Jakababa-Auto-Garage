import { Injectable, NotFoundException } from '@nestjs/common';
import { ServiceCategory } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGalleryDto, UpdateGalleryDto } from './dto';

@Injectable()
export class GalleryService {
  constructor(private readonly prisma: PrismaService) {}

  list(category?: ServiceCategory) {
    return this.prisma.galleryItem.findMany({ where: category ? { category } : {}, orderBy: { createdAt: 'desc' } });
  }
  create(dto: CreateGalleryDto) {
    return this.prisma.galleryItem.create({ data: { ...dto, isStockImage: dto.isStockImage ?? true } });
  }
  async update(id: string, dto: UpdateGalleryDto) {
    if (!(await this.prisma.galleryItem.findUnique({ where: { id } }))) throw new NotFoundException('Gallery item not found.');
    return this.prisma.galleryItem.update({ where: { id }, data: dto });
  }
  async remove(id: string) {
    if (!(await this.prisma.galleryItem.findUnique({ where: { id } }))) throw new NotFoundException('Gallery item not found.');
    await this.prisma.galleryItem.delete({ where: { id } });
    return { deleted: true };
  }
}
