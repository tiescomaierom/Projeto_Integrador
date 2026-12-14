import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FoodType } from '../../database/entities/food-type.entity';
import { FoodTypesService } from './food-types.service';

@Module({
  imports: [TypeOrmModule.forFeature([FoodType])],
  providers: [FoodTypesService],
  exports: [FoodTypesService],
})
export class FoodTypesModule {}
