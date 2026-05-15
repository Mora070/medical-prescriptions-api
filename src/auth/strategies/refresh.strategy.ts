import { Injectable } from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';

import {
  ExtractJwt,
  Strategy,
  StrategyOptionsWithRequest,
} from 'passport-jwt';

import { ConfigService } from '@nestjs/config';

@Injectable()
export class RefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(configService: ConfigService) {
    const options: StrategyOptionsWithRequest = {
      jwtFromRequest:
        ExtractJwt.fromBodyField('refreshToken'),

      secretOrKey: configService.get<string>(
        'JWT_REFRESH_SECRET',
      ) as string,

      passReqToCallback: true,
    };

    super(options);
  }

  validate(req: any, payload: any) {
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      refreshToken: req.body.refreshToken,
    };
  }
}