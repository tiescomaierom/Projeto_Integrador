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

@Entity('users')
@Index('uq_users_clinic_scope_email', ['clinicScope', 'email'], { unique: true })
@Index('uq_users_clinic_scope_cpf', ['clinicScope', 'cpf'], { unique: true })
@Index('uq_users_id_clinic', ['id', 'clinicId'], { unique: true })
@Index('idx_users_clinic_role', ['clinicId', 'role'])
@Check(
  'ck_users_role_clinic',
  "(role = 'dev' AND clinic_id IS NULL) OR (role IN ('admin', 'user') AND clinic_id IS NOT NULL)",
)
@Check('ck_users_tutor_cpf', "role <> 'user' OR cpf IS NOT NULL")
@Check('ck_users_staff_email', "role = 'user' OR email IS NOT NULL")
export class User {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true, nullable: true })
  clinicId!: number | null;

  @ManyToOne(() => Clinic, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'clinic_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_users_clinic',
  })
  clinic!: Clinic | null;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  email!: string | null;

  @Column({ type: 'char', length: 11, nullable: true })
  cpf!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  whatsapp!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address!: string | null;

  @Column({
    name: 'notify_vaccine_whatsapp',
    type: 'boolean',
    default: false,
  })
  notifyVaccineWhatsapp!: boolean;

  @Column({ name: 'notify_visit_email', type: 'boolean', default: false })
  notifyVisitEmail!: boolean;

  @Column({ type: 'varchar', length: 30, nullable: true })
  crmv!: string | null;

  @Column({ name: 'crmv_state', type: 'char', length: 2, nullable: true })
  crmvState!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  specialties!: string | null;

  @Column({ name: 'signature_path', type: 'varchar', length: 255, nullable: true })
  signaturePath!: string | null;

  @Column({
    name: 'clinic_scope',
    type: 'int',
    unsigned: true,
    asExpression: 'IFNULL(clinic_id, 0)',
    generatedType: 'STORED',
    insert: false,
    update: false,
  })
  clinicScope!: number;

  @Column({ name: 'password_hash', type: 'varchar', length: 100, select: false })
  passwordHash!: string;

  @Column({ type: 'enum', enum: ['dev', 'admin', 'user'] })
  role!: 'dev' | 'admin' | 'user';

  @Column({ name: 'must_change_password', type: 'boolean', default: true })
  mustChangePassword!: boolean;

  @Column({ name: 'password_changed_at', type: 'datetime', nullable: true })
  passwordChangedAt!: Date | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'created_at', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;
}
