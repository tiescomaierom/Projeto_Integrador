import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PublicClinicDto {
  @ApiProperty({ example: 'clinica-demo' })
  slug!: string;

  @ApiProperty({ example: 'Clínica PetCare' })
  name!: string;

  @ApiPropertyOptional({ example: '/uploads/clinicas/logo.png', nullable: true })
  logoPath!: string | null;

  constructor(slug: string, name: string, logoPath: string | null) {
    this.slug = slug;
    this.name = name;
    this.logoPath = logoPath;
  }
}
