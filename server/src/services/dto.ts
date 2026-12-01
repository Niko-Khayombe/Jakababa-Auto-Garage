import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength,
} from 'class-validator';
import { ServiceCategory } from '../generated/prisma/client';
import { Trim } from '../common/transforms';
import { IsImagePathOrUrl } from '../common/validators';

const list = () =>
  Transform(({ value }) =>
    Array.isArray(value) ? value.map((v) => (typeof v === 'string' ? v.trim() : v)).filter((v) => v !== '') : value,
  );

export class CreateServiceDto {
  @ApiProperty() @Trim() @IsString() @MinLength(2) @MaxLength(120)
  name: string;

  @ApiProperty() @Trim() @IsString() @MinLength(10) @MaxLength(2000)
  description: string;

  @ApiProperty({ enum: ServiceCategory }) @IsEnum(ServiceCategory)
  category: ServiceCategory;

  @ApiPropertyOptional({ description: 'Image URL (file upload is not implemented in v1)' })
  @Trim() @IsOptional() @IsImagePathOrUrl() @MaxLength(1000)
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Optional starting price in KES' })
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100_000_000)
  startingPrice?: number | null;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional() @list() @IsArray() @ArrayMaxSize(20) @IsString({ each: true }) @MaxLength(200, { each: true })
  features?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional() @list() @IsArray() @ArrayMaxSize(20) @IsString({ each: true }) @MaxLength(200, { each: true })
  benefits?: string[];

  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(10_000)
  sortOrder?: number;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}

export class ServiceQuery {
  @ApiPropertyOptional({ enum: ServiceCategory }) @IsOptional() @IsEnum(ServiceCategory)
  category?: ServiceCategory;
}
