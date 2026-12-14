import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { VetVisit } from './vet-visit.entity';

@Entity('visit_attachments')
@Index('idx_visit_attachments_visit', ['vetVisitId', 'clinicId'])
@Check('ck_visit_attachments_size', 'size_bytes BETWEEN 1 AND 2097152')
export class VisitAttachment {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @Column({ name: 'vet_visit_id', type: 'int', unsigned: true })
  vetVisitId!: number;

  @ManyToOne(() => VetVisit, { onDelete: 'CASCADE' })
  @JoinColumn([
    {
      name: 'vet_visit_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_visit_attachments_vet_visit',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  vetVisit!: VetVisit;

  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName!: string;

  @Column({ name: 'size_bytes', type: 'int', unsigned: true })
  sizeBytes!: number;

  @Column({ type: 'mediumblob' })
  content!: Buffer;

  @Column({ name: 'created_at', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;
}
