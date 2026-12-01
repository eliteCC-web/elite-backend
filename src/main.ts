// Importar polyfills primero
import './polyfills';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  // Detrás del proxy de Railway: toma la IP real del visitante.
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  const configService = app.get(ConfigService);
  
  // Prefijo global para todas las rutas
  app.setGlobalPrefix('api');
  
  // CORS: orígenes permitidos por variable de entorno (separados por coma).
  const origenes = (configService.get<string>('CORS_ORIGINS') || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (process.env.NODE_ENV !== 'production') {
    origenes.push('http://localhost:3000', 'http://127.0.0.1:3000');
  }
  app.enableCors({
    origin: origenes,
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
    maxAge: 86400, // 24 horas
  });

  // Pipes globales
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina propiedades no esperadas
      forbidNonWhitelisted: true, // Rechaza peticiones con propiedades no esperadas
      transform: true, // Transforma automáticamente los datos a los tipos especificados
    }),
  );
  
  // Middlewares
  app.use(cookieParser());
  
  // Puerto de la aplicación
  const port = configService.get('PORT') || 3001;
  
  await app.listen(port);
  logger.log(`Application running on port ${port}`);
}

bootstrap();