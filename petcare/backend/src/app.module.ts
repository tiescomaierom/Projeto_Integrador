import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AlertsModule } from './alerts/alerts.module';
import { AuthModule } from './auth/auth.module';
import { CareRecordsModule } from './care-records/care-records.module';
import { CarePlanModule } from './care-plan/care-plan.module';
import { CatalogModule } from './catalog/catalog.module';
import { ClinicsModule } from './clinics/clinics.module';
import { CommonModule } from './common/common.module';
import { EnvironmentVariables, validateEnv } from './config/env.validation';
import { DevModule } from './dev/dev.module';
import { MailModule } from './mail/mail.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PetsModule } from './pets/pets.module';
import { TutorsModule } from './tutors/tutors.module';
import { VetVisitsModule } from './vet-visits/vet-visits.module';
import { WeightRecordsModule } from './weight-records/weight-records.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // petcare/.env, partindo de backend/src ou backend/dist.
      // No Docker o arquivo não existe no container: o compose entrega as variáveis.
      envFilePath: resolve(__dirname, '../../.env'),
      validate: validateEnv,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>) => ({
        type: 'mysql',
        host: config.get('DB_HOST', { infer: true }),
        port: config.get('DB_PORT', { infer: true }),
        username: config.get('DB_USER', { infer: true }),
        password: config.get('DB_PASSWORD', { infer: true }),
        database: config.get('DB_NAME', { infer: true }),
        // Todas as entidades, para as relações entre elas sempre resolverem
        entities: [resolve(__dirname, 'database/entities/*.entity{.ts,.js}')],
        // NUNCA alterar as tabelas do alwaysdata automaticamente
        synchronize: false,
      }),
    }),
    CommonModule,
    MailModule,
    AlertsModule,
    AuthModule,
    ClinicsModule,
    DevModule,
    TutorsModule,
    CatalogModule,
    PetsModule,
    CareRecordsModule,
    CarePlanModule,
    WeightRecordsModule,
    VetVisitsModule,
    NotificationsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
