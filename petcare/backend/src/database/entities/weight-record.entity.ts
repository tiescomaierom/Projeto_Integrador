import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { decimalNumberTransformer } from '../value-transformers';
import { Pet } from './pet.entity';

@Entity('weight_records')
@Index('idx_weight_records_pet_weighed', ['petId', 'weighedOn'])
@Check('ck_weight_records_range', 'weight_kg BETWEEN 0.05 AND 150.00')
export class WeightRecord {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @Column({ name: 'pet_id', type: 'int', unsigned: true })
  petId!: number;

  @ManyToOne(() => Pet, { onDelete: 'CASCADE' })
  @JoinColumn([
    {
      name: 'pet_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_weight_records_pet',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  pet!: Pet;

  @Column({ name: 'weighed_on', type: 'date' })
  weighedOn!: string;

  @Column({
    name: 'weight_kg',
    type: 'decimal',
    precision: 5,
    scale: 2,
    transformer: decimalNumberTransformer,
  })
  weightKg!: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes!: string | null;
}
