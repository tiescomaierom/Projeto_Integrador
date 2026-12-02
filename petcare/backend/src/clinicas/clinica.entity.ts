import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Tutor } from '../tutores/tutor.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('clinicas')
export class Clinica {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'VitaPet Centro Veterinário' })
  @Column({ name: 'nome_fantasia' })
  nomeFantasia: string;

  @ApiProperty({ example: '12.345.678/0001-99' })
  @Column({ unique: true })
  cnpj: string;

  @ApiProperty({ example: 'vitapet-centro' })
  @Column({ unique: true })
  slug: string;

  @ApiProperty({ example: 'https://exemplo.com/logo.png' })
  @Column({ name: 'logo_url', nullable: true })
  logoUrl: string;

  @ApiProperty({ example: true })
  @Column({ name: 'plantao_24h', default: false })
  plantao24h: boolean;

  @ApiProperty({ example: '(11) 98765-4321' })
  @Column({ name: 'telefone_emergencia', nullable: true })
  telefoneEmergencia: string;

  @ApiProperty({ example: 'CRMV-SP 12345' })
  @Column({ name: 'crmv_uf' })
  crmvUf: string;

  @ApiProperty({ example: 'Dra. Maria Silva' })
  @Column({ name: 'veterinario_responsavel' })
  veterinarioResponsavel: string;

  @ApiProperty({ example: 'https://exemplo.com/assinatura.png' })
  @Column({ name: 'assinatura_digital_url', nullable: true })
  assinaturaDigitalUrl: string;

  @OneToMany(() => Tutor, (tutor) => tutor.clinica)
  tutores: Tutor[];
}
