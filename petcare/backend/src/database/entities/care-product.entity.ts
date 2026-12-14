import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Clinic } from './clinic.entity';

@Entity('care_products')
@Index('uq_care_products_id_clinic', ['id', 'clinicId'], { unique: true })
@Index('uq_care_products_clinic_type_name', ['clinicId', 'type', 'name'], { unique: true })
@Index('idx_care_products_clinic_type_active', ['clinicId', 'type', 'isActive'])
export class CareProduct {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @ManyToOne(() => Clinic, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'clinic_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_care_products_clinic',
  })
  clinic!: Clinic;

  @Column({ type: 'enum', enum: ['vaccine', 'dewormer', 'flea_tick', 'medication'] })
  type!: 'vaccine' | 'dewormer' | 'flea_tick' | 'medication';

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description!: string | null;

  @Column({ name: 'source_reference', type: 'varchar', length: 500, nullable: true })
  sourceReference!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
