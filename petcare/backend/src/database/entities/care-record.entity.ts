import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CareProduct } from './care-product.entity';
import { Pet } from './pet.entity';

@Entity('care_records')
@Index('uq_care_records_id_clinic', ['id', 'clinicId'], { unique: true })
@Index('idx_care_records_pet_applied', ['petId', 'appliedOn'])
@Index('idx_care_records_next_due', ['nextDueOn'])
@Check('ck_care_records_dose_number', 'dose_number >= 1')
export class CareRecord {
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
      foreignKeyConstraintName: 'fk_care_records_pet',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  pet!: Pet;

  @Column({ name: 'product_id', type: 'int', unsigned: true })
  productId!: number;

  @ManyToOne(() => CareProduct, { onDelete: 'RESTRICT' })
  @JoinColumn([
    {
      name: 'product_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_care_records_product',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  product!: CareProduct;

  @Column({ name: 'applied_on', type: 'date' })
  appliedOn!: string;

  @Column({ name: 'dose_number', type: 'tinyint', unsigned: true, default: 1 })
  doseNumber!: number;

  @Column({ name: 'next_due_on', type: 'date', nullable: true })
  nextDueOn!: string | null;

  @Column({ name: 'batch_number', type: 'varchar', length: 80, nullable: true })
  batchNumber!: string | null;

  @Column({ name: 'veterinarian_name', type: 'varchar', length: 120, nullable: true })
  veterinarianName!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes!: string | null;
}
