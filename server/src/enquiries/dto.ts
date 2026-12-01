import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { PaginationQuery } from '../common/pagination';
import { Trim } from '../common/transforms';

export class CreateEnquiryDto {
  @ApiProperty() @Trim() @IsString() @MinLength(2) @MaxLength(100)
  name: string;

  @ApiProperty() @Trim() @IsEmail() @MaxLength(254)
  email: string;

  @ApiPropertyOptional() @Trim() @IsOptional() @Matches(/^\+?[0-9 ()-]{9,20}$/, { message: 'phone must be a valid phone number' })
  phone?: string;

  @ApiProperty() @Trim() @IsString() @MinLength(3) @MaxLength(150)
  subject: string;

  @ApiProperty() @Trim() @IsString() @MinLength(10, { message: 'message must be at least 10 characters' }) @MaxLength(3000)
  message: string;

  @ApiPropertyOptional({ description: 'Leave empty (spam trap)' })
  @IsOptional() @IsString() @MaxLength(0, { message: 'Spam detected' })
  website?: string;
}

export class EnquiryQuery extends PaginationQuery {
  @ApiPropertyOptional() @Trim() @IsOptional() @IsString() @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ description: 'Filter by read state' })
  @IsOptional() @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value)) @IsBoolean()
  isRead?: boolean;
}
