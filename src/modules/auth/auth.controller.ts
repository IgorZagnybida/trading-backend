import {
  Body,
  Controller,
  HttpCode,
  Post,
  Put,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ApiCookieAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { ConfigService } from "@nestjs/config";
import { CookieOptions, Response } from "express";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { Public } from "../../common/decorators/public.decorator";
import { JwtRefreshGuard } from "./guards/jwt-refresh.guard";
import {
  CurrentUser,
  AuthUser,
} from "../../common/decorators/current-user.decorator";

@ApiTags("auth")
@Controller()
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  private cookieOptions(maxAgeSec: number): CookieOptions {
    const domain = this.config.get<string>("cookie.domain");
    return {
      httpOnly: true,
      secure: this.config.get<boolean>("cookie.secure"),
      sameSite: this.config.get<"lax" | "strict" | "none">("cookie.sameSite"),
      domain,
      maxAge: maxAgeSec * 1000,
      path: "/",
    };
  }

  private clearCookieOptions(): CookieOptions {
    const options = this.cookieOptions(0);
    delete options.maxAge;
    return options;
  }

  private setAuthCookies(
    res: Response,
    accessToken: string,
    refreshToken: string,
  ) {
    res.cookie(
      "access_token",
      accessToken,
      this.cookieOptions(this.config.getOrThrow<number>("jwt.accessTtl")),
    );
    res.cookie(
      "refresh_token",
      refreshToken,
      this.cookieOptions(this.config.getOrThrow<number>("jwt.refreshTtl")),
    );
  }

  @Public()
  @Post("login")
  @HttpCode(200)
  @ApiOperation({ summary: "Login and set httpOnly auth cookies" })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.auth.validateUser(dto.email, dto.password);
    const tokens = await this.auth.login(user);
    this.setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return { id: String(user._id), email: user.email, role: user.role };
  }

  @Public()
  @UseGuards(JwtRefreshGuard)
  @Put("refresh")
  @ApiCookieAuth("refresh_token")
  @ApiOperation({ summary: "Rotate tokens using the refresh cookie" })
  async refresh(
    @CurrentUser() user: AuthUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.auth.refresh(user.id, user.email, user.role);
    this.setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return { success: true };
  }

  @Put("logout")
  @ApiCookieAuth("access_token")
  @ApiOperation({ summary: "Logout and clear auth cookies" })
  async logout(
    @CurrentUser("id") userId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.logout(userId);
    res.clearCookie("access_token", this.clearCookieOptions());
    res.clearCookie("refresh_token", this.clearCookieOptions());
    return { success: true };
  }
}
