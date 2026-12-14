import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsCpf } from '../../common/validation/is-cpf';

// Dados do tutor conforme a D-014. Nunca aceita role nem clinic_id do cliente.
export class CreateTutorDto {
  @ApiProperty({ example: 'Mariana Souza' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: '529.982.247-25' })
  @IsCpf()
  cpf!: string;

  @ApiProperty({ example: '(48) 99999-0000' })
  @IsString()
  @MinLength(8)
  @MaxLength(30)
  whatsapp!: string;

  @ApiPropertyOptional({ example: 'tutor@email.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  @MaxLength(160)
  email?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyVaccineWhatsapp?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyVisitEmail?: boolean;
}
