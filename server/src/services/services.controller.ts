import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/admin.decorator';
import { CreateServiceDto, ServiceQuery, UpdateServiceDto } from './dto';
import { ServicesService } from './services.service';

@ApiTags('Services')
@Controller('services')
export class ServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get() list(@Query() q: ServiceQuery) { return this.services.listPublic(q.category); }
  @Get(':id') one(@Param('id') id: string) { return this.services.findPublic(id); }
}

@ApiTags('Admin · Services')
@AdminOnly()
@Controller('admin/services')
export class AdminServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get() list() { return this.services.listAll(); }
  @Post() create(@Body() dto: CreateServiceDto) { return this.services.create(dto); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateServiceDto) { return this.services.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.services.remove(id); }
}
