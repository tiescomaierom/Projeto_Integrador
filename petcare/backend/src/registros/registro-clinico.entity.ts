import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Pet } from '../pets/pet.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('registros_clinicos')
export class RegistroClinico {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Pet, (pet) => pet.registros, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pet_id' })
  pet: Pet;

  @ApiProperty({ example: 'PREVENTIVO' })
  @Column({
    type: 'enum',
    enum: ['PREVENTIVO', 'PESAGEM', 'CONSULTA'],
  })
  tipo: string;

  @ApiProperty({ example: '2026-06-01' })
  @Column({ type: 'date', name: 'data_registro' })
  dataRegistro: Date;

  @ApiProperty({ example: 'Vacina V10 Anual' })
  @Column({ name: 'produto_vacina', nullable: true })
  produtoVacina: string;

  @ApiProperty({ example: '2027-06-01' })
  @Column({ type: 'date', name: 'proximo_reforco', nullable: true })
  proximoReforco: Date;

  @ApiProperty({ example: 29.0 })
  @Column('decimal', {
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: {
      to: (v: number) => v,
      from: (v: string | null) => (v ? Number(v) : null),
    },
  })
  peso: number;

  @ApiProperty({ example: 'Paciente saudável, sem alterações clínicas aparentes.' })
  @Column({ type: 'text', name: 'resumo_diagnostico', nullable: true })
  resumoDiagnostico: string;

  @ApiProperty({ example: 'Lote #8832 - Sem reações adversas.' })
  @Column({ type: 'text', nullable: true })
  observacoes: string;

  @ApiProperty({ example: 'https://exemplo.com/receituario.pdf' })
  @Column({ name: 'anexo_pdf_url', nullable: true })
  anexoPdfUrl: string;

  @ApiProperty({ example: 'Dra. Maria Silva' })
  @Column({ name: 'veterinario_responsavel', nullable: true })
  veterinarioResponsavel: string;
}
