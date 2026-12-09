import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CareRecord } from './care-record.entity';
import { Clinic } from './clinic.entity';
import { Pet } from './pet.entity';
import { User } from './user.entity';

@Entity('notifications')
@Index('uq_notifications_dedupe_key', ['dedupeKey'], { unique: true })
@Index('idx_notifications_user_read', ['userId', 'readAt'])
export class Notification {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @ManyToOne(() => Clinic, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'clinic_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_notifications_clinic',
  })
  clinic!: Clinic;

  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn([
    {
      name: 'user_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_notifications_user',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  user!: User;

  @Column({ name: 'pet_id', type: 'int', unsigned: true })
  petId!: number;

  @ManyToOne(() => Pet, { onDelete: 'CASCADE' })
  @JoinColumn([
    {
      name: 'pet_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_notifications_pet',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  pet!: Pet;

  @Column({ name: 'care_record_id', type: 'int', unsigned: true, nullable: true })
  careRecordId!: number | null;

  @ManyToOne(() => CareRecord, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn([
    {
      name: 'care_record_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_notifications_care_record',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  careRecord!: CareRecord | null;

  @Column({
    type: 'enum',
    enum: ['upcoming', 'due_today', 'overdue', 'document_available'],
  })
  kind!: 'upcoming' | 'due_today' | 'overdue' | 'document_available';

  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ type: 'varchar', length: 500 })
  message!: string;

  @Column({ name: 'due_on', type: 'date', nullable: true })
  dueOn!: string | null;

  @Column({ name: 'read_at', type: 'datetime', nullable: true })
  readAt!: Date | null;

  @Column({ name: 'email_sent_at', type: 'datetime', nullable: true })
  emailSentAt!: Date | null;

  @Column({ name: 'dedupe_key', type: 'varchar', length: 191 })
  dedupeKey!: string;
}
