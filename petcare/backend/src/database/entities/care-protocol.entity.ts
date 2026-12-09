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
import { Clinic } from './clinic.entity';
import { Species } from './species.entity';

@Entity('care_protocols')
@Index('idx_care_protocols_clinic_species_product', ['clinicId', 'speciesId', 'productId'])
@Check('ck_care_protocols_age_range', 'max_age_days IS NULL OR max_age_days >= min_age_days')
@Check('ck_care_protocols_series', 'series_doses >= 1')
@Check('ck_care_protocols_source', 'CHAR_LENGTH(TRIM(source_reference)) > 0')
export class CareProtocol {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @Column({ name: 'product_id', type: 'int', unsigned: true })
  productId!: number;

  @ManyToOne(() => CareProduct, { onDelete: 'RESTRICT' })
  @JoinColumn([
    {
      name: 'product_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_care_protocols_product',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  product!: CareProduct;

  @Column({ name: 'species_id', type: 'tinyint', unsigned: true })
  speciesId!: number;

  @ManyToOne(() => Species, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'species_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_care_protocols_species',
  })
  species!: Species;

  @ManyToOne(() => Clinic, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'clinic_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_care_protocols_clinic',
  })
  clinic!: Clinic;

  @Column({ name: 'min_age_days', type: 'smallint', unsigned: true })
  minAgeDays!: number;

  @Column({ name: 'max_age_days', type: 'smallint', unsigned: true, nullable: true })
  maxAgeDays!: number | null;

  @Column({ name: 'is_core', type: 'boolean', default: false })
  isCore!: boolean;

  @Column({ name: 'series_doses', type: 'tinyint', unsigned: true, default: 1 })
  seriesDoses!: number;

  @Column({ name: 'series_interval_days', type: 'smallint', unsigned: true, nullable: true })
  seriesIntervalDays!: number | null;

  @Column({ name: 'booster_interval_days', type: 'smallint', unsigned: true, nullable: true })
  boosterIntervalDays!: number | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes!: string | null;

  @Column({ name: 'source_reference', type: 'varchar', length: 500 })
  sourceReference!: string;
}
