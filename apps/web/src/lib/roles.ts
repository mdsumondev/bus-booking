export const USER_ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  PASSENGER: "Passenger",
  OPERATOR: "Operator",
  ADMIN: "Admin",
};

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value);
}

export const ROLE_HOME: Record<UserRole, string> = {
  PASSENGER: "/dashboard",
  OPERATOR: "/operator",
  ADMIN: "/admin",
};
