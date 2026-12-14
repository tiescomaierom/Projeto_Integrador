import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CareProduct } from '../database/entities/care-product.entity';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { CareRecord } from '../database/entities/care-record.entity';
import { PetsModule } from '../pets/pets.module';
import { CareRecordsController } from './care-records.controller';
import { CareRecordsService } from './care-records.service';

@Module({
  imports: [TypeOrmModule.forFeature([CareRecord, CareProduct, CareProtocol]), PetsModule],
  controllers: [CareRecordsController],
  providers: [CareRecordsService],
})
export class CareRecordsModule {}
