import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Breed } from '../database/entities/breed.entity';
import { CareProduct } from '../database/entities/care-product.entity';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { FoodType } from '../database/entities/food-type.entity';
import { LifeStage } from '../database/entities/life-stage.entity';
import { Species } from '../database/entities/species.entity';
import { CareGuidanceController } from './care-guidance.controller';
import { CareGuidanceService } from './care-guidance.service';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Species, Breed, CareProduct, CareProtocol, LifeStage, FoodType]),
  ],
  controllers: [CatalogController, CareGuidanceController],
  providers: [CatalogService, CareGuidanceService],
  exports: [CatalogService],
})
export class CatalogModule {}
