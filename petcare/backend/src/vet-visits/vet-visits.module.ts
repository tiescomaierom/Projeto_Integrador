import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Clinic } from '../database/entities/clinic.entity';
import { User } from '../database/entities/user.entity';
import { VetVisit } from '../database/entities/vet-visit.entity';
import { VisitAttachment } from '../database/entities/visit-attachment.entity';
import { PetsModule } from '../pets/pets.module';
import { VetVisitsController } from './vet-visits.controller';
import { VetVisitsService } from './vet-visits.service';

@Module({
  imports: [TypeOrmModule.forFeature([VetVisit, VisitAttachment, Clinic, User]), PetsModule],
  controllers: [VetVisitsController],
  providers: [VetVisitsService],
})
export class VetVisitsModule {}
