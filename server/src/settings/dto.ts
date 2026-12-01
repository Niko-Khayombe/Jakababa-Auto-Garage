import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateBy, ValidationOptions } from 'class-validator';
import { TrimKeep } from '../common/transforms';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SOCIAL = ['facebook', 'instagram', 'twitter', 'tiktok', 'youtube', 'linkedin'];

const isPlainObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Opening hours: object whose keys are weekday names and values are short strings. */
export function IsOpeningHours(options?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isOpeningHours',
      validator: {
        validate: (v) => isPlainObject(v) && Object.entries(v).every(([k, val]) => DAYS.includes(k) && typeof val === 'string' && val.length <= 40),
        defaultMessage: () => 'openingHours must map weekday names (Monday…Sunday) to text of up to 40 characters',
      },
    },
    options,
  );
}

/** Social links: supported networks only, values empty or http(s) URLs. */
export function IsSocialLinks(options?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isSocialLinks',
      validator: {
        validate: (v) =>
          isPlainObject(v) &&
          Object.entries(v).every(([k, val]) => SOCIAL.includes(k) && typeof val === 'string' && val.length <= 300 && (val === '' || /^https?:\/\/\S+$/i.test(val))),
        defaultMessage: () => `socialLinks supports ${SOCIAL.join(', ')} with empty or http(s) URLs`,
      },
    },
    options,
  );
}

export class UpdateSettingsDto {
  @ApiPropertyOptional() @TrimKeep() @IsOptional() @IsString() @MinLength(2) @MaxLength(100)
  businessName?: string;

  @ApiPropertyOptional() @TrimKeep() @IsOptional() @IsString() @MinLength(2) @MaxLength(150)
  tagline?: string;

  @ApiPropertyOptional() @TrimKeep() @IsOptional() @IsString() @MinLength(10) @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional() @TrimKeep() @IsOptional() @IsString() @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional() @TrimKeep() @IsOptional() @IsEmail() @MaxLength(254)
  email?: string;

  @ApiPropertyOptional({ description: 'Digits only with country code, e.g. 254700000000' })
  @TrimKeep() @IsOptional() @Matches(/^\d{9,15}$/, { message: 'whatsapp must be digits only, with country code (no + or spaces)' })
  whatsapp?: string;

  @ApiPropertyOptional() @TrimKeep() @IsOptional() @IsString() @MaxLength(200)
  location?: string;

  @ApiPropertyOptional({ description: 'Google Maps embed URL. Leave blank to hide the map.' })
  @TrimKeep() @IsOptional() @Matches(/^$|^https:\/\/www\.google\.com\/maps\/embed\?[^\s]+$/, { message: 'mapEmbedUrl must be a Google Maps embed URL (https://www.google.com/maps/embed?...) or empty' })
  @MaxLength(1500)
  mapEmbedUrl?: string;

  @ApiPropertyOptional({ example: { Monday: '08:00 – 17:30', Sunday: 'Closed' } })
  @IsOptional() @IsOpeningHours()
  openingHours?: Record<string, string>;

  @ApiPropertyOptional({ example: { facebook: 'https://facebook.com/...' } })
  @IsOptional() @IsSocialLinks()
  socialLinks?: Record<string, string>;
}

export class UpdateAiSettingsDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  aiEnabled?: boolean;

  @ApiPropertyOptional() @TrimKeep() @IsOptional() @IsString() @MinLength(5) @MaxLength(500)
  aiWelcomeMessage?: string;

  @ApiPropertyOptional({ description: 'Extra facts the assistant may use (policies, notes). Not shown publicly.' })
  @TrimKeep() @IsOptional() @IsString() @MaxLength(3000)
  aiBusinessInfo?: string;
}
