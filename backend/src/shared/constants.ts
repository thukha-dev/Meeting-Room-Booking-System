export const ROLES = {
  ADMIN: "admin",
  OWNER: "owner",
  USER: "user",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  BOOKING_OVERLAP: "BOOKING_OVERLAP",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;
