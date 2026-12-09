import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Clinic } from './clinic.entity';
import { Species } from './species.entity';

@Entity('life_stages')
@Index('uq_life_stages_id_clinic', ['id', 'clinicId'], { unique: true })
@Index('idx_life_stages_clinic_species', ['clinicId', 'speciesId'])
@Check('ck_life_stages_age_range', 'max_age_months IS NULL OR max_age_months >= min_age_months')
@Check('ck_life_stages_source', 'CHAR_LENGTH(TRIM(source_reference)) > 0')
export class LifeStage {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @ManyToOne(() => Clinic, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'clinic_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_life_stages_clinic',
  })
  clinic!: Clinic;

  @Column({ name: 'species_id', type: 'tinyint', unsigned: true })
  speciesId!: number;

  @ManyToOne(() => Species, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'species_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_life_stages_species',
  })
  species!: Species;

  @Column({
    name: 'size_category',
    type: 'enum',
    enum: ['small', 'medium', 'large', 'giant'],
    nullable: true,
  })
  sizeCategory!: 'small' | 'medium' | 'large' | 'giant' | null;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ name: 'min_age_months', type: 'smallint', unsigned: true })
  minAgeMonths!: number;

  @Column({ name: 'max_age_months', type: 'smallint', unsigned: true, nullable: true })
  maxAgeMonths!: number | null;

  @Column({ name: 'source_reference', type: 'varchar', length: 500 })
  sourceReference!: string;
}
