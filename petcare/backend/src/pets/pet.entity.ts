import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Tutor } from '../tutores/tutor.entity';
import { RegistroClinico } from '../registros/registro-clinico.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('pets')
export class Pet {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Tutor, (tutor) => tutor.pets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tutor_id' })
  tutor: Tutor;

  @ApiProperty({ example: 'Thor' })
  @Column()
  nome: string;

  @ApiProperty({ example: 'Canino' })
  @Column()
  especie: string;

  @ApiProperty({ example: 'Golden Retriever' })
  @Column()
  raca: string;

  @ApiProperty({ example: 'Macho' })
  @Column()
  sexo: string;

  @ApiProperty({ example: false })
  @Column({ default: false })
  castrado: boolean;

  @ApiProperty({ example: '985141002345678' })
  @Column({ nullable: true })
  microchip: string;

  @ApiProperty({ example: 'Grande' })
  @Column()
  porte: string;

  @ApiProperty({ example: 'adulto' })
  @Column({ name: 'estagio_vida' })
  estagioVida: string;

  @ApiProperty({ example: 28.5 })
  @Column('decimal', {
    precision: 5,
    scale: 2,
    transformer: {
      to: (v: number) => v,
      from: (v: string | null) => (v ? Number(v) : null),
    },
  })
  pesoAtual: number;

  @ApiProperty({ example: '2022-05-10' })
  @Column({ type: 'date', nullable: true, name: 'data_nascimento' })
  dataNascimento: Date;

  @OneToMany(() => RegistroClinico, (reg) => reg.pet)
  registros: RegistroClinico[];
}
