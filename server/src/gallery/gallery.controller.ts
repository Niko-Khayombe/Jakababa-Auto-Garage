import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/admin.decorator';
import { CreateGalleryDto, GalleryQuery, UpdateGalleryDto } from './dto';
import { GalleryService } from './gallery.service';

@ApiTags('Gallery')
@Controller('gallery')
export class GalleryController {
  constructor(private readonly gallery: GalleryService) {}
  @Get() list(@Query() q: GalleryQuery) { return this.gallery.list(q.category); }
}

@ApiTags('Admin · Gallery')
@AdminOnly()
@Controller('admin/gallery')
export class AdminGalleryController {
  constructor(private readonly gallery: GalleryService) {}
  @Post() create(@Body() dto: CreateGalleryDto) { return this.gallery.create(dto); }
  @Patch(':id') update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateGalleryDto) { return this.gallery.update(id, dto); }
  @Delete(':id') @HttpCode(200) remove(@Param('id', ParseUUIDPipe) id: string) { return this.gallery.remove(id); }
}
