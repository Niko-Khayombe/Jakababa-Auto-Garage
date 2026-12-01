import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminOnly } from '../auth/admin.decorator';
import { AppointmentsService } from './appointments.service';
import { AppointmentQuery, CreateAppointmentDto, UpdateStatusDto } from './dto';

@ApiTags('Appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  create(@Body() dto: CreateAppointmentDto) { return this.appointments.create(dto); }
}

@ApiTags('Admin · Appointments')
@AdminOnly()
@Controller('admin/appointments')
export class AdminAppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Get() list(@Query() q: AppointmentQuery) { return this.appointments.list(q); }
  @Get(':id') one(@Param('id', ParseUUIDPipe) id: string) { return this.appointments.findOne(id); }
  @Patch(':id/status') status(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStatusDto) {
    return this.appointments.updateStatus(id, dto.status);
  }
  @Delete(':id') @HttpCode(200) remove(@Param('id', ParseUUIDPipe) id: string) { return this.appointments.remove(id); }
}
