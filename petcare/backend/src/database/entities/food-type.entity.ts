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
import { LifeStage } from './life-stage.entity';
import { Species } from './species.entity';

@Entity('food_types')
@Index('idx_food_types_clinic_species', ['clinicId', 'speciesId'])
@Check('ck_food_types_source', 'CHAR_LENGTH(TRIM(source_reference)) > 0')
export class FoodType {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @ManyToOne(() => Clinic, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'clinic_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_food_types_clinic',
  })
  clinic!: Clinic;

  @Column({ name: 'species_id', type: 'tinyint', unsigned: true })
  speciesId!: number;

  @ManyToOne(() => Species, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'species_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_food_types_species',
  })
  species!: Species;

  @Column({ name: 'life_stage_id', type: 'int', unsigned: true, nullable: true })
  lifeStageId!: number | null;

  @ManyToOne(() => LifeStage, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn([
    {
      name: 'life_stage_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_food_types_life_stage',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  lifeStage!: LifeStage | null;

  @Column({
    name: 'size_category',
    type: 'enum',
    enum: ['small', 'medium', 'large', 'giant'],
    nullable: true,
  })
  sizeCategory!: 'small' | 'medium' | 'large' | 'giant' | null;

  @Column({ name: 'special_need', type: 'varchar', length: 100, nullable: true })
  specialNeed!: string | null;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description!: string | null;

  @Column({ name: 'feeding_notes', type: 'varchar', length: 500, nullable: true })
  feedingNotes!: string | null;

  @Column({ name: 'source_reference', type: 'varchar', length: 500 })
  sourceReference!: string;
}
