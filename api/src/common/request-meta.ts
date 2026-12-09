import type { Request } from 'express';

export type RequestMeta = {
  ip: string | null;
  userAgent: string | null;
};

export function getRequestMeta(req: Request): RequestMeta {
  return {
    ip: req.ip ?? null,
    userAgent: req.headers['user-agent'] ?? null,
  };
}
