import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CareRecord } from '../database/entities/care-record.entity';
import { Clinic } from '../database/entities/clinic.entity';
import { Notification } from '../database/entities/notification.entity';
import { User } from '../database/entities/user.entity';
import { AlertsService } from './alerts.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Clinic, CareRecord, Notification, User]),
  ],
  providers: [AlertsService],
  exports: [AlertsService],
})
export class AlertsModule {}
