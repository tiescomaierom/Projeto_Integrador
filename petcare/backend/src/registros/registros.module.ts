import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistroClinico } from './registro-clinico.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RegistroClinico])],
  exports: [TypeOrmModule],
})
export class RegistrosModule {}
