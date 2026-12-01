import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsEnum, IsOptional, IsString, IsUUID, Matches, MaxLength, MinLength } from 'class-validator';
import { AppointmentStatus } from '../generated/prisma/client';
import { PaginationQuery } from '../common/pagination';
import { Trim } from '../common/transforms';

export class CreateAppointmentDto {
  @ApiProperty() @Trim() @IsString() @MinLength(2) @MaxLength(100)
  customerName: string;

  @ApiProperty({ example: '+254 700 000 000' })
  @Trim() @IsString() @Matches(/^\+?[0-9 ()-]{9,20}$/, { message: 'phone must be a valid phone number (9–20 digits)' })
  phone: string;

  @ApiPropertyOptional() @Trim() @IsOptional() @IsEmail() @MaxLength(254)
  email?: string;

  @ApiProperty() @Trim() @IsString() @MinLength(2) @MaxLength(60)
  vehicleMake: string;

  @ApiProperty() @Trim() @IsString() @MinLength(1) @MaxLength(60)
  vehicleModel: string;

  @ApiPropertyOptional({ example: 'KDA 123A' })
  @Trim() @IsOptional() @IsString() @MaxLength(15)
  registrationNumber?: string;

  @ApiProperty() @IsUUID()
  serviceId: string;

  @ApiProperty({ example: '2026-12-15', description: 'YYYY-MM-DD, today or later (Nairobi time)' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'preferredDate must be in YYYY-MM-DD format' })
  preferredDate: string;

  @ApiProperty({ example: '09:30' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'preferredTime must be in HH:MM (24h) format' })
  preferredTime: string;

  @ApiProperty() @Trim() @IsString() @MinLength(10, { message: 'description must be at least 10 characters' }) @MaxLength(2000)
  description: string;

  @ApiPropertyOptional() @Trim() @IsOptional() @IsString() @MaxLength(1000)
  notes?: string;

  /** Honeypot: real users never see or fill this field. */
  @ApiPropertyOptional({ description: 'Leave empty (spam trap)' })
  @IsOptional() @IsString() @MaxLength(0, { message: 'Spam detected' })
  website?: string;
}

export class UpdateStatusDto {
  @ApiProperty({ enum: AppointmentStatus }) @IsEnum(AppointmentStatus)
  status: AppointmentStatus;
}

export class AppointmentQuery extends PaginationQuery {
  @ApiPropertyOptional({ enum: AppointmentStatus }) @IsOptional() @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @ApiPropertyOptional({ description: 'Preferred date, YYYY-MM-DD' })
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date?: string;

  @ApiPropertyOptional({ description: 'Search name, phone, vehicle or registration' })
  @Trim() @IsOptional() @IsString() @MaxLength(100)
  search?: string;
}
