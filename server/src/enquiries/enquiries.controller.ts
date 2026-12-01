import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminOnly } from '../auth/admin.decorator';
import { CreateEnquiryDto, EnquiryQuery } from './dto';
import { EnquiriesService } from './enquiries.service';

@ApiTags('Enquiries')
@Controller('enquiries')
export class EnquiriesController {
  constructor(private readonly enquiries: EnquiriesService) {}
  @Post() @Throttle({ default: { limit: 5, ttl: 60_000 } })
  create(@Body() dto: CreateEnquiryDto) { return this.enquiries.create(dto); }
}

@ApiTags('Admin · Enquiries')
@AdminOnly()
@Controller('admin/enquiries')
export class AdminEnquiriesController {
  constructor(private readonly enquiries: EnquiriesService) {}
  @Get() list(@Query() q: EnquiryQuery) { return this.enquiries.list(q); }
  @Get(':id') one(@Param('id', ParseUUIDPipe) id: string) { return this.enquiries.findOne(id); }
  @Patch(':id/read') read(@Param('id', ParseUUIDPipe) id: string) { return this.enquiries.markRead(id); }
  @Delete(':id') @HttpCode(200) remove(@Param('id', ParseUUIDPipe) id: string) { return this.enquiries.remove(id); }
}
