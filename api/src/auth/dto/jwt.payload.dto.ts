export type { AuthToken as AuthSessionTokenDto, AuthTokens as AuthSessionTokens } from '@beauty/shared';

/**
 * sKey identifies the session (one per device/sign-in) and stays the same across refreshes.
 * sId changes on every refresh, so an old refresh token stops working once it was used.
 */
export type JwtPayload = {
  sub: string;
  sId: string;
  sKey: string;
};

export type AccessTokenPayload = JwtPayload;

export enum AuthCookieNames {
  accessToken = 'accessToken',
  refreshToken = 'refreshToken',
}
