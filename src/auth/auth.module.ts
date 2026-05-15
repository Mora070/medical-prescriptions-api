import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StringValue } from 'ms';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshStrategy } from './strategies/refresh.strategy';
import { RolesGuard } from '../common/guards/roles.guard';
@Module({
  imports: [
    ConfigModule,PassportModule,

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),

        signOptions: {
          expiresIn: configService.getOrThrow<string>('JWT_ACCESS_TTL') as StringValue,
        },
      }),
    }),
  ],

  controllers: [AuthController],
  providers: [AuthService,JwtStrategy,RefreshStrategy,RolesGuard],
  exports: [AuthService],
})
export class AuthModule {}