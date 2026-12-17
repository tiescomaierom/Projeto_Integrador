import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertsModule } from '../alerts/alerts.module';
import { CatalogCloneService } from '../clinics/catalog-clone.service';
import { Clinic } from '../database/entities/clinic.entity';
import { User } from '../database/entities/user.entity';
import { DevController } from './dev.controller';
import { DevService } from './dev.service';

@Module({
  imports: [TypeOrmModule.forFeature([Clinic, User]), AlertsModule],
  controllers: [DevController],
  providers: [DevService, CatalogCloneService],
})
export class DevModule {}
