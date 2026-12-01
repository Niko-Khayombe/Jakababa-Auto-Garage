import { Module } from '@nestjs/common';
import { AdminAppointmentsController, AppointmentsController } from './appointments.controller';
import { AppointmentsService } from './appointments.service';

@Module({ controllers: [AppointmentsController, AdminAppointmentsController], providers: [AppointmentsService] })
export class AppointmentsModule {}
