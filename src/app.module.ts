// src/app.module.ts - ACTUALIZACIÓN
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { RoleModule } from './role/role.module';
import { PermissionModule } from './permission/permission.module';
import { AuthModule } from './auth/auth.module';
import { StoreModule } from './store/store.module';
import { EventModule } from './event/event.module'; // NUEVO
import { SeedModule } from './seed/seed.module';
import { ScheduleModule } from './schedule/schedule.module';
import { EmailVerificationModule } from './email-verification/email-verification.module';

@Module({
  imports: [
    // Configuración
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    
    // Base de datos
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        autoLoadEntities: true,
        // El esquema solo se sincroniza si se pide de forma explícita (primer arranque o cambio de entidades).
        synchronize: configService.get<string>('DB_SYNCHRONIZE') === 'true',
        logging: ['error', 'warn'],
      }),
    }),
    
    // Módulos de la aplicación
    AuthModule,
    UserModule,
    RoleModule,
    PermissionModule,
    StoreModule,
    EventModule, // NUEVO
    ScheduleModule,
    EmailVerificationModule,
    SeedModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}