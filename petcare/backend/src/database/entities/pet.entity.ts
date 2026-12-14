import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Breed } from './breed.entity';
import { Clinic } from './clinic.entity';
import { Species } from './species.entity';
import { User } from './user.entity';

@Entity('pets')
@Index('uq_pets_id_clinic', ['id', 'clinicId'], { unique: true })
@Index('idx_pets_clinic_user', ['clinicId', 'userId'])
@Index('idx_pets_species', ['speciesId'])
@Index('idx_pets_breed_clinic', ['breedId', 'clinicId'])
export class Pet {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'clinic_id', type: 'int', unsigned: true })
  clinicId!: number;

  @ManyToOne(() => Clinic, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'clinic_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_pets_clinic',
  })
  clinic!: Clinic;

  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn([
    {
      name: 'user_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_pets_user',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  tutor!: User;

  @Column({ name: 'species_id', type: 'tinyint', unsigned: true })
  speciesId!: number;

  @ManyToOne(() => Species, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'species_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'fk_pets_species',
  })
  species!: Species;

  @Column({ name: 'breed_id', type: 'int', unsigned: true, nullable: true })
  breedId!: number | null;

  @ManyToOne(() => Breed, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn([
    {
      name: 'breed_id',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'fk_pets_breed',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  breed!: Breed | null;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'enum', enum: ['male', 'female'] })
  sex!: 'male' | 'female';

  @Column({ name: 'birth_date', type: 'date' })
  birthDate!: string;

  @Column({ name: 'birth_date_is_estimated', type: 'boolean', default: false })
  birthDateIsEstimated!: boolean;

  @Column({
    name: 'size_category',
    type: 'enum',
    enum: ['small', 'medium', 'large', 'giant'],
    nullable: true,
  })
  sizeCategory!: 'small' | 'medium' | 'large' | 'giant' | null;

  @Column({ type: 'boolean', default: false })
  neutered!: boolean;

  @Column({ name: 'special_need', type: 'varchar', length: 100, nullable: true })
  specialNeed!: string | null;

  @Column({ name: 'microchip_code', type: 'varchar', length: 30, nullable: true })
  microchipCode!: string | null;

  @Column({ name: 'photo_path', type: 'varchar', length: 255, nullable: true })
  photoPath!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes!: string | null;
}
