import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/admin.decorator';
import { UpdateAiSettingsDto, UpdateSettingsDto } from './dto';
import { SettingsService } from './settings.service';

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}
  @Get() get() { return this.settings.getPublic(); }
}

@ApiTags('Admin · Settings')
@AdminOnly()
@Controller('admin')
export class AdminSettingsController {
  constructor(private readonly settings: SettingsService) {}
  @Patch('settings') update(@Body() dto: UpdateSettingsDto) { return this.settings.update(dto); }
  @Get('ai-settings') getAi() { return this.settings.getAi(); }
  @Patch('ai-settings') updateAi(@Body() dto: UpdateAiSettingsDto) { return this.settings.updateAi(dto); }
}
