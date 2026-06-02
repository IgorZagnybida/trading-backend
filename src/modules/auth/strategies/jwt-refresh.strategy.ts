import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { Request } from "express";
import * as bcrypt from "bcryptjs";
import { UsersService } from "../../users/users.service";
import { JwtPayload } from "./jwt-access.strategy";

const refreshCookieExtractor = (req: Request): string | null =>
  req?.cookies?.refresh_token ?? null;

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  "jwt-refresh",
) {
  constructor(
    config: ConfigService,
    private readonly users: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([refreshCookieExtractor]),
      secretOrKey: config.getOrThrow<string>("jwt.refreshSecret"),
      ignoreExpiration: false,
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    const token = refreshCookieExtractor(req);
    if (!token) {
      throw new UnauthorizedException("No refresh token");
    }
    const user = await this.users.findByIdWithRefresh(payload.sub);
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException();
    }
    const matches = await bcrypt.compare(token, user.refreshTokenHash);
    if (!matches) {
      throw new UnauthorizedException("Refresh token mismatch");
    }
    return { id: payload.sub, email: payload.email, role: payload.role };
  }
}
