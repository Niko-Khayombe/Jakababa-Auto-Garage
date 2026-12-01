import { Injectable, NotFoundException } from '@nestjs/common';
import { ServiceCategory } from '../generated/prisma/client';
import { slugify } from '../common/slug';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './dto';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  listPublic(category?: ServiceCategory) {
    return this.prisma.service.findMany({
      where: { isActive: true, ...(category ? { category } : {}) },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  listAll() {
    return this.prisma.service.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
  }

  async findPublic(idOrSlug: string) {
    const service = await this.prisma.service.findFirst({
      where: { isActive: true, ...(UUID_RE.test(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug }) },
    });
    if (!service) throw new NotFoundException('Service not found.');
    return service;
  }

  private async uniqueSlug(name: string, excludeId?: string) {
    const base = slugify(name) || 'service';
    let slug = base;
    for (let i = 2; ; i++) {
      const hit = await this.prisma.service.findUnique({ where: { slug } });
      if (!hit || hit.id === excludeId) return slug;
      slug = `${base}-${i}`;
    }
  }

  async create(dto: CreateServiceDto) {
    const slug = await this.uniqueSlug(dto.name);
    return this.prisma.service.create({
      data: {
        name: dto.name, slug, description: dto.description, category: dto.category,
        imageUrl: dto.imageUrl, startingPrice: dto.startingPrice ?? null,
        features: dto.features ?? [], benefits: dto.benefits ?? [],
        isActive: dto.isActive ?? true, sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async update(id: string, dto: UpdateServiceDto) {
    const existing = await this.prisma.service.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Service not found.');
    const slug = dto.name && dto.name !== existing.name ? await this.uniqueSlug(dto.name, id) : undefined;
    return this.prisma.service.update({ where: { id }, data: { ...dto, ...(slug ? { slug } : {}) } });
  }

  async remove(id: string) {
    const existing = await this.prisma.service.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Service not found.');
    await this.prisma.service.delete({ where: { id } }); // appointments keep serviceName; FK is SET NULL
    return { deleted: true };
  }
}
