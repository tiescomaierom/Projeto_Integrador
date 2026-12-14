import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiPropertyOptional({
    example: 'clinica-demo',
    description: 'Slug da clínica. Sem ele, só o dev consegue entrar.',
  })
  @IsOptional()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  @MaxLength(60)
  clinicSlug?: string;

  @ApiProperty({ example: 'tutor@email.com', description: 'E-mail ou CPF' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  identifier!: string;

  @ApiProperty({ example: 'senha-com-8-ou-mais' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  password!: string;
}
