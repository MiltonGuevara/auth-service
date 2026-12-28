import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import {Redis} from 'ioredis';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './atrategies/jwt.strategy.js';
import { User } from './entities/user.entity.js';
import { Organization } from './entities/organization.entity.js';
import { Role } from './entities/role.entity.js';
import { Permission } from './entities/permission.entity.js';
import { OrganizationMember } from './entities/organization-member.entity.js';
import { MailModule } from '../mail/mail.module.js';
@Module({
  imports: [
    TypeOrmModule.forFeature([User, Organization, Role, Permission, OrganizationMember]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    // Configuración asíncrona de JWT

  JwtModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const privateKeyPath = configService.get<string>('JWT_PRIVATE_KEY_PATH');
    const privateKeyB64 = configService.get<string>('JWT_PRIVATE_KEY_B64')?.trim();

    let privateKey: string;

    if (privateKeyPath) {
      privateKey = fs
        .readFileSync(path.resolve(process.cwd(), privateKeyPath), 'utf8')
        .replace(/\r\n/g, '\n')
        .trim();
    } else if (privateKeyB64) {
      privateKey = Buffer.from(privateKeyB64, 'base64')
        .toString('utf8')
        .replace(/\r\n/g, '\n')
        .trim();
    } else {
      throw new Error('Define JWT_PRIVATE_KEY_PATH o JWT_PRIVATE_KEY_B64 en .env');
    }

    if (!privateKey.includes('BEGIN PRIVATE KEY') && !privateKey.includes('BEGIN RSA PRIVATE KEY')) {
      throw new Error('La clave privada no tiene un formato PEM RSA válido');
    }

    const publicKey = fs
      .readFileSync(path.join(process.cwd(), 'keys', 'public.pem'), 'utf8')
      .replace(/\r\n/g, '\n')
      .trim();

    return {
      privateKey,
      publicKey,
      signOptions: {
        algorithm: 'RS256',
        expiresIn: '15m',
      },
    };
  },
}),
    MailModule
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    {
      provide: 'REDIS_CLIENT',
      inject: [ConfigService], // 👈 Ya no lleva 'imports', solo inject y useFactory
      useFactory: (configService: ConfigService) => {
        const redis = new Redis({
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
        });

        // Manejo de errores de conexión para prevenir caídas fatales de la aplicación
        redis.on('error', (err) => {
          console.error('❌ Error de conexión en Redis:', err.message);
        });

        return redis;
      },
    },
  ],
  exports: [AuthService, JwtModule, 'REDIS_CLIENT'],
})
export class AuthModule {}