import type { Role } from "./constants";

export type AuthUser = {
  id: string;
  name: string;
  role: Role;
};

export type JwtPayload = {
  sub: string;
  role: Role;
  name: string;
  iat?: number;
  exp?: number;
};
