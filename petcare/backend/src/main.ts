import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

const bootstrap = async (): Promise<void> => {
  const app = await NestFactory.create(AppModule);

  // Cabeçalhos de segurança em todas as respostas
  app.use(helmet());

  // CORS: autoriza só o site Vue (localhost:3000) a chamar esta API
  app.enableCors({ origin: 'http://localhost:3000' });

  // Todas as rotas começam com /api
  app.setGlobalPrefix('api');

  // Valida a entrada pelos DTOs e descarta campos que o DTO não declara
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Swagger: documentação e testes da API em http://localhost:8080/api/docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API do PetCare')
    .setDescription('Rotas da API do PetCare')
    .setVersion('1.0')
    // Botão "Authorize" para colar o token do POST /api/auth/login
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(8080);
};

void bootstrap();
