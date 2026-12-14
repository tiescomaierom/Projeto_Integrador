import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Pet } from './pet.entity';

@Entity('vet_visits')
@Index('uq_vet_visits_id_clinic', ['id', 'clinicId'], { unique: true })
@Index('idx_vet_visits_pet_visited', ['petId', 'visitedOn'])
export class VetVisit {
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
      foreignKeyConstraintName: 'fk_vet_visits_pet',
    },
    { name: 'clinic_id', referencedColumnName: 'clinicId' },
  ])
  pet!: Pet;

  @Column({ name: 'visited_on', type: 'date' })
  visitedOn!: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  reason!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ name: 'veterinarian_name', type: 'varchar', length: 120 })
  veterinarianName!: string;
}
