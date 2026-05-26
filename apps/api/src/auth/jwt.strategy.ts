import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

interface JwtPayload {
  sub: string
  tenDangNhap: string
  vaiTro: string
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'dental-secret-key',
    })
  }

  validate(payload: JwtPayload) {
    return { maTK: payload.sub, tenDangNhap: payload.tenDangNhap, vaiTro: payload.vaiTro }
  }
}
