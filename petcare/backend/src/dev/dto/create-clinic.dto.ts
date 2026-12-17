import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateClinicDto {
  @ApiProperty({ example: 'clinica-demo', description: 'kebab-case, minúsculo e imutável' })
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'O slug deve ter só letras minúsculas, números e hífens.',
  })
  @MinLength(3)
  @MaxLength(60)
  slug!: string;

  @ApiProperty({ example: 'Clínica PetCare Demo' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({
    default: true,
    description:
      'Copia o catálogo-base para a clínica nova (padrão: sim). Depois fica independente.',
  })
  @IsOptional()
  @IsBoolean()
  cloneBaseCatalog?: boolean;
}
