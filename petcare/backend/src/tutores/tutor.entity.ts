import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Clinica } from '../clinicas/clinica.entity';
import { Pet } from '../pets/pet.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('tutores')
export class Tutor {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Clinica, (clinica) => clinica.tutores, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clinica_id' })
  clinica: Clinica;

  @ApiProperty({ example: 'João da Silva' })
  @Column({ name: 'nome_completo' })
  nomeCompleto: string;

  @ApiProperty({ example: '123.456.789-00' })
  @Column({ unique: true })
  cpf: string;

  @ApiProperty({ example: '(11) 99999-9999' })
  @Column()
  whatsapp: string;

  @ApiProperty({ example: 'joao@email.com' })
  @Column({ unique: true })
  email: string;

  @Column({ name: 'senha_hash' })
  senhaHash: string;

  @ApiProperty({ example: 'Rua das Flores, 123 - São Paulo/SP' })
  @Column({ type: 'text', nullable: true })
  endereco: string;

  @ApiProperty({ example: true })
  @Column({ name: 'notificacoes_whatsapp', default: true })
  notificacoesWhatsapp: boolean;

  @ApiProperty({ example: true })
  @Column({ name: 'notificacoes_email', default: true })
  notificacoesEmail: boolean;

  @ApiProperty({ example: 'VP#9042mS' })
  @Column({ name: 'senha_provisoria', nullable: true })
  senhaProvisoria: string;

  @OneToMany(() => Pet, (pet) => pet.tutor)
  pets: Pet[];
}
