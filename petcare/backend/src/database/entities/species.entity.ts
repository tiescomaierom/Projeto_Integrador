import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('species')
@Index('uq_species_code', ['code'], { unique: true })
export class Species {
  @PrimaryGeneratedColumn({ type: 'tinyint', unsigned: true })
  id!: number;

  @Column({ type: 'varchar', length: 20 })
  code!: string;

  @Column({ type: 'varchar', length: 40 })
  name!: string;
}
