import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LifeStage } from '../../database/entities/life-stage.entity';
import { LifeStagesService } from './life-stages.service';

@Module({
  imports: [TypeOrmModule.forFeature([LifeStage])],
  providers: [LifeStagesService],
  exports: [LifeStagesService],
})
export class LifeStagesModule {}
