import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DEFAULT_SETTINGS } from './defaults';
import { UpdateAiSettingsDto, UpdateSettingsDto } from './dto';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /** The single settings row (id = 1); created from defaults if missing. */
  async getRow() {
    return this.prisma.businessSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...DEFAULT_SETTINGS } });
  }

  async getPublic() {
    const s = await this.getRow();
    return {
      businessName: s.businessName, tagline: s.tagline, description: s.description, phone: s.phone, email: s.email,
      whatsapp: s.whatsapp, location: s.location, mapEmbedUrl: s.mapEmbedUrl, openingHours: s.openingHours,
      socialLinks: s.socialLinks, aiEnabled: s.aiEnabled, aiWelcomeMessage: s.aiWelcomeMessage,
    };
  }

  async update(dto: UpdateSettingsDto) {
    await this.getRow();
    const { mapEmbedUrl, ...rest } = dto;
    await this.prisma.businessSettings.update({
      where: { id: 1 },
      data: { ...rest, ...(mapEmbedUrl !== undefined ? { mapEmbedUrl: mapEmbedUrl || null } : {}) },
    });
    return this.getPublic();
  }

  async getAi() {
    const s = await this.getRow();
    const key = process.env.OPENROUTER_API_KEY?.trim();
    return {
      aiEnabled: s.aiEnabled,
      aiWelcomeMessage: s.aiWelcomeMessage,
      aiBusinessInfo: s.aiBusinessInfo,
      // Status only: the key itself is never returned.
      status: {
        openrouterConfigured: !!key,
        model: process.env.OPENROUTER_MODEL || 'openrouter/free',
        mode: !s.aiEnabled ? 'disabled' : key ? 'openrouter' : 'fallback',
      },
    };
  }

  async updateAi(dto: UpdateAiSettingsDto) {
    await this.getRow();
    await this.prisma.businessSettings.update({ where: { id: 1 }, data: dto });
    return this.getAi();
  }
}
