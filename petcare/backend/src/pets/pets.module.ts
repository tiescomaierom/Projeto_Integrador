import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Breed } from '../database/entities/breed.entity';
import { CareRecord } from '../database/entities/care-record.entity';
import { Pet } from '../database/entities/pet.entity';
import { Species } from '../database/entities/species.entity';
import { User } from '../database/entities/user.entity';
import { VetVisit } from '../database/entities/vet-visit.entity';
import { VisitAttachment } from '../database/entities/visit-attachment.entity';
import { WeightRecord } from '../database/entities/weight-record.entity';
import { PetsController } from './pets.controller';
import { PetsService } from './pets.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Pet,
      User,
      Species,
      Breed,
      CareRecord,
      WeightRecord,
      VetVisit,
      VisitAttachment,
    ]),
  ],
  controllers: [PetsController],
  providers: [PetsService],
  exports: [PetsService],
})
export class PetsModule {}
