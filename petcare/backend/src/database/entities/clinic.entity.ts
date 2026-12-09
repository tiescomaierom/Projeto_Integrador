import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('clinics')
@Index('uq_clinics_slug', ['slug'], { unique: true })
@Index('uq_clinics_cnpj', ['cnpj'], { unique: true })
export class Clinic {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ type: 'varchar', length: 60 })
  slug!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description!: string | null;

  @Column({ type: 'char', length: 14, nullable: true })
  cnpj!: string | null;

  @Column({ name: 'logo_path', type: 'varchar', length: 255, nullable: true })
  logoPath!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone!: string | null;

  @Column({ name: 'emergency_phone', type: 'varchar', length: 30, nullable: true })
  emergencyPhone!: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  email!: string | null;

  @Column({ name: 'address_line', type: 'varchar', length: 160, nullable: true })
  addressLine!: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  city!: string | null;

  @Column({ type: 'char', length: 2, nullable: true })
  state!: string | null;

  @Column({ name: 'is_on_call_24h', type: 'boolean', default: false })
  isOnCall24h!: boolean;

  @Column({ name: 'slot_duration_minutes', type: 'smallint', unsigned: true, default: 30 })
  slotDurationMinutes!: number;

  @Column({ name: 'weekdays_open_at', type: 'time', nullable: true })
  weekdaysOpenAt!: string | null;

  @Column({ name: 'weekdays_close_at', type: 'time', nullable: true })
  weekdaysCloseAt!: string | null;

  @Column({ name: 'saturday_open_at', type: 'time', nullable: true })
  saturdayOpenAt!: string | null;

  @Column({ name: 'saturday_close_at', type: 'time', nullable: true })
  saturdayCloseAt!: string | null;

  @Column({ name: 'is_template', type: 'boolean', default: false })
  isTemplate!: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'created_at', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;
}
