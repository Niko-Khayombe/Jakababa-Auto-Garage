import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class LoginDto {
  @ApiProperty({ example: 'admin@example.com' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password: string;
}

export class ChangePasswordDto {
  @ApiProperty()
  @IsString()
  @MaxLength(128)
  currentPassword: string;

  @ApiProperty({
    description: 'At least 12 characters with upper, lower, number and symbol',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  @Matches(/[a-z]/, { message: 'newPassword needs a lowercase letter' })
  @Matches(/[A-Z]/, { message: 'newPassword needs an uppercase letter' })
  @Matches(/\d/, { message: 'newPassword needs a number' })
  @Matches(/[^A-Za-z0-9]/, { message: 'newPassword needs a symbol' })
  newPassword: string;
}

export class RequestPasswordOtpDto {
  @ApiProperty({ example: 'admin@example.com' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(254)
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'admin@example.com' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @Matches(/^\d{6}$/, { message: 'OTP must be exactly six digits' })
  otp: string;

  @ApiProperty({
    description: 'At least 12 characters with upper, lower, number and symbol',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  @Matches(/[a-z]/, { message: 'newPassword needs a lowercase letter' })
  @Matches(/[A-Z]/, { message: 'newPassword needs an uppercase letter' })
  @Matches(/\d/, { message: 'newPassword needs a number' })
  @Matches(/[^A-Za-z0-9]/, { message: 'newPassword needs a symbol' })
  newPassword: string;
}
