import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Clinic } from './clinic.entity';
import { Species } from './species.entity';

@Entity('breeds')
@Index('uq_breeds_id_clinic', ['id', 'clinicId'], { unique: true })
@Index('idx_breeds_clinic_species', ['clinicId', 'speciesId'])
export class Breed {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @ManyToOne(() => Clinic, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'clinic_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_breeds_clinic',
  })
  clinic!: Clinic;

  @Column({ name: 'species_id', type: 'tinyint', unsigned: true })
  speciesId!: number;

  @ManyToOne(() => Species, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'species_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_breeds_species',
  })
  species!: Species;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({
    name: 'size_category',
    type: 'enum',
    enum: ['small', 'medium', 'large', 'giant'],
    nullable: true,
  })
  sizeCategory!: 'small' | 'medium' | 'large' | 'giant' | null;
}
