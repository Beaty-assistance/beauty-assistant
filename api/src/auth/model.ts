import type { Request } from 'express';
import type { User } from '../user/user.entity';

export type RequestUser = User & {
  sId: string;
  sKey: string;
};

export type RequestExt = Request & { user: RequestUser };
