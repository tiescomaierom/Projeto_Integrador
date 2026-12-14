import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Breed } from '../../database/entities/breed.entity';
import { BreedsService } from './breeds.service';

@Module({
  imports: [TypeOrmModule.forFeature([Breed])],
  providers: [BreedsService],
  exports: [BreedsService],
})
export class BreedsModule {}
