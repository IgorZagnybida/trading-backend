import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { UsersService } from "../users/users.service";
import { UserDocument } from "../users/schemas/user.schema";
import { JwtPayload } from "./strategies/jwt-access.strategy";

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<UserDocument> {
    const user = await this.users.findByEmailWithSecret(email);
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException("Invalid credentials");
    }
    return user;
  }

  private async signTokens(payload: JwtPayload): Promise<TokenPair> {
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.getOrThrow<string>("jwt.accessSecret"),
      expiresIn: this.config.getOrThrow<number>("jwt.accessTtl"),
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.getOrThrow<string>("jwt.refreshSecret"),
      expiresIn: this.config.getOrThrow<number>("jwt.refreshTtl"),
    });
    return { accessToken, refreshToken };
  }

  private async issue(payload: JwtPayload): Promise<TokenPair> {
    const tokens = await this.signTokens(payload);
    await this.users.setRefreshTokenHash(
      payload.sub,
      await bcrypt.hash(tokens.refreshToken, 10),
    );
    return tokens;
  }

  login(user: UserDocument): Promise<TokenPair> {
    return this.issue({
      sub: String(user._id),
      email: user.email,
      role: user.role,
    });
  }

  refresh(userId: string, email: string, role: string): Promise<TokenPair> {
    return this.issue({ sub: userId, email, role });
  }

  async logout(userId: string): Promise<void> {
    await this.users.setRefreshTokenHash(userId, null);
  }
}
