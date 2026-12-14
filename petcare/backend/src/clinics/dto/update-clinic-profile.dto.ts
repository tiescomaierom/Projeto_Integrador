import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export class ClinicDataDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @ApiPropertyOptional({ example: '12345678000195', description: 'Só dígitos' })
  @IsOptional()
  @Matches(/^\d{14}$/, { message: 'O CNPJ precisa ter 14 dígitos.' })
  cnpj?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  emergencyPhone?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  @MaxLength(160)
  email?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(160)
  addressLine?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string | null;

  @ApiPropertyOptional({ example: 'SC' })
  @IsOptional()
  @Matches(/^[A-Z]{2}$/)
  state?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isOnCall24h?: boolean;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(10)
  @Max(240)
  slotDurationMinutes?: number;

  @ApiPropertyOptional({ example: '08:00' })
  @IsOptional()
  @Matches(TIME)
  weekdaysOpenAt?: string | null;

  @ApiPropertyOptional({ example: '18:00' })
  @IsOptional()
  @Matches(TIME)
  weekdaysCloseAt?: string | null;

  @ApiPropertyOptional({ example: '08:00' })
  @IsOptional()
  @Matches(TIME)
  saturdayOpenAt?: string | null;

  @ApiPropertyOptional({ example: '12:00' })
  @IsOptional()
  @Matches(TIME)
  saturdayCloseAt?: string | null;
}

export class VeterinarianDataDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ example: '12345' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  crmv?: string | null;

  @ApiPropertyOptional({ example: 'SC' })
  @IsOptional()
  @Length(2, 2)
  @Matches(/^[A-Z]{2}$/)
  crmvState?: string | null;

  @ApiPropertyOptional({ example: 'Clínica geral, dermatologia' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  specialties?: string | null;
}

export class UpdateClinicProfileDto {
  @ApiPropertyOptional({ type: ClinicDataDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ClinicDataDto)
  clinic?: ClinicDataDto;

  @ApiPropertyOptional({ type: VeterinarianDataDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => VeterinarianDataDto)
  veterinarian?: VeterinarianDataDto;
}
