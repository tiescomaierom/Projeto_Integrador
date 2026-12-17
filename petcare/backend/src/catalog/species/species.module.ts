import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Species } from '../../database/entities/species.entity';
import { SpeciesService } from './species.service';

@Module({
  imports: [TypeOrmModule.forFeature([Species])],
  providers: [SpeciesService],
  exports: [SpeciesService],
})
export class SpeciesModule {}
