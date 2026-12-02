import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Clinica } from './clinica.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Clinica])],
  exports: [TypeOrmModule],
})
export class ClinicasModule {}
