import {
  type AuthResponse,
  type SignInDto,
  type SignUpDto,
  signInSchema,
  signUpSchema,
} from '@beauty/shared';
import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { StrictRateLimit } from '../common/rate-limit/rate-limit';
import { getRequestMeta } from '../common/request-meta';
import { AuthService } from './auth.service';
import { clearTokensCookie, setTokensCookie } from './cookies';
import { CurrentUser } from './decorators/current-user.decorator';
import { JwtGuard, JwtRefreshGuard } from './guards';
import type { RequestUser } from './model';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @StrictRateLimit()
  @Post('sign-up')
  async signUp(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body({ schema: signUpSchema }) body: SignUpDto,
  ): Promise<AuthResponse> {
    const result = await this.authService.registerUser(body, getRequestMeta(req));
    setTokensCookie(result, res);
    return result;
  }

  @StrictRateLimit()
  @HttpCode(HttpStatus.OK)
  @Post('sign-in')
  async signIn(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body({ schema: signInSchema }) body: SignInDto,
  ): Promise<AuthResponse> {
    const result = await this.authService.login(body, getRequestMeta(req));
    setTokensCookie(result, res);
    return result;
  }

  /** Refresh token comes from the `refresh_token` cookie or the `refresh-token` header. */
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @CurrentUser() user: RequestUser,
  ): Promise<AuthResponse> {
    const result = await this.authService.refresh(user, getRequestMeta(req));
    setTokensCookie(result, res);
    return result;
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtGuard)
  @Post('logout')
  async logout(
    @Res({ passthrough: true }) res: Response,
    @CurrentUser() user: RequestUser,
  ): Promise<void> {
    await this.authService.logout(user);
    clearTokensCookie(res);
  }

  /** Ends every other session of the user, keeps the current one. */
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtGuard)
  @Post('logout-all')
  async logoutAll(@CurrentUser() user: RequestUser): Promise<void> {
    await this.authService.logoutAll(user);
  }
}
