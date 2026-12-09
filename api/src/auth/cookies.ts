import type { CookieOptions, Response } from 'express';
import { AuthCookieNames, AuthSessionTokens } from './dto';

export const AuthCookies: Record<AuthCookieNames, CookieOptions & { name: string }> = {
  accessToken: {
    name: 'access_token',
    httpOnly: true,
    path: '/',
  },
  refreshToken: {
    name: 'refresh_token',
    httpOnly: true,
    path: '/auth',
  },
};

function baseCookieOptions(): CookieOptions {
  return {
    domain: process.env.BASE_DOMAIN || undefined,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };
}

/**
 * Sets the tokens with `response.cookie(...)`, for the web client.
 * The mobile app uses the tokens from the response body instead.
 */
export function setTokensCookie(tokens: AuthSessionTokens, response: Response): void {
  for (const cookieName of Object.values(AuthCookieNames)) {
    const { name, ...options } = AuthCookies[cookieName];
    response.cookie(name, tokens[cookieName].token, {
      ...baseCookieOptions(),
      ...options,
      expires: tokens[cookieName].expirationDate,
    });
  }
}

export function clearTokensCookie(response: Response): void {
  for (const cookieName of Object.values(AuthCookieNames)) {
    const { name, ...options } = AuthCookies[cookieName];
    response.clearCookie(name, { ...baseCookieOptions(), ...options });
  }
}
