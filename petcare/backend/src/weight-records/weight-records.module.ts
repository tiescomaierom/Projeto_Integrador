import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WeightRecord } from '../database/entities/weight-record.entity';
import { PetsModule } from '../pets/pets.module';
import { WeightRecordsController } from './weight-records.controller';
import { WeightRecordsService } from './weight-records.service';

@Module({
  imports: [TypeOrmModule.forFeature([WeightRecord]), PetsModule],
  controllers: [WeightRecordsController],
  providers: [WeightRecordsService],
})
export class WeightRecordsModule {}
