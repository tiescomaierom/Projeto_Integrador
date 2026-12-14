import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { EnvironmentVariables, validateEnv } from './config/env.validation';
import { Clinic } from './database/entities/clinic.entity';
import { BreedsModule } from './catalog/breeds/breeds.module';
import { CareProductsModule } from './catalog/care-products/care-products.module';
import { CareProtocolsModule } from './catalog/care-protocols/care-protocols.module';
import { FoodTypesModule } from './catalog/food-types/food-types.module';
import { LifeStagesModule } from './catalog/life-stages/life-stages.module';
import { SpeciesModule } from './catalog/species/species.module';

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
        // registra sozinho as entidades usadas nos módulos (forFeature)
        autoLoadEntities: true,
        // NUNCA alterar as tabelas do alwaysdata automaticamente
        synchronize: false,
      }),
    }),
    TypeOrmModule.forFeature([Clinic]),
    SpeciesModule,
    BreedsModule,
    LifeStagesModule,
    CareProductsModule,
    CareProtocolsModule,
    FoodTypesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
