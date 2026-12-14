import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { CareRecord } from '../database/entities/care-record.entity';
import { FoodType } from '../database/entities/food-type.entity';
import { LifeStage } from '../database/entities/life-stage.entity';
import { PetsModule } from '../pets/pets.module';
import { CarePlanController } from './care-plan.controller';
import { CarePlanService } from './care-plan.service';

@Module({
  imports: [TypeOrmModule.forFeature([CareProtocol, CareRecord, LifeStage, FoodType]), PetsModule],
  controllers: [CarePlanController],
  providers: [CarePlanService],
})
export class CarePlanModule {}
