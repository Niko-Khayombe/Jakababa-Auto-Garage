import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ServiceCategory } from '../generated/prisma/client';
import { Trim } from '../common/transforms';
import { IsImagePathOrUrl } from '../common/validators';

export class CreateGalleryDto {
  @ApiProperty() @Trim() @IsString() @MinLength(2) @MaxLength(120)
  title: string;

  @ApiPropertyOptional() @Trim() @IsOptional() @IsString() @MaxLength(500)
  description?: string;

  @ApiProperty({ enum: ServiceCategory }) @IsEnum(ServiceCategory)
  category: ServiceCategory;

  @ApiProperty({ description: 'Image URL (file upload is not implemented in v1)' })
  @Trim() @IsImagePathOrUrl() @MaxLength(1000)
  imageUrl: string;

  @ApiPropertyOptional({ description: 'True while the image is a sample/stock photo, not a verified Jakababa project' })
  @IsOptional() @IsBoolean()
  isStockImage?: boolean;
}
export class UpdateGalleryDto extends PartialType(CreateGalleryDto) {}

export class GalleryQuery {
  @ApiPropertyOptional({ enum: ServiceCategory }) @IsOptional() @IsEnum(ServiceCategory)
  category?: ServiceCategory;
}
