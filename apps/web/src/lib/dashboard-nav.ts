import type { UserRole } from "@/lib/roles";

export type DashboardNavItem = {
  label: string;
  href: string;
  soon?: boolean;
};

export type DashboardNavConfig = {
  eyebrow: string;
  title: string;
  description: string;
  items: DashboardNavItem[];
};

export const DASHBOARD_NAV: Record<UserRole, DashboardNavConfig> = {
  PASSENGER: {
    eyebrow: "Passenger dashboard",
    title: "Your journeys, at a glance.",
    description: "Find your next bus and keep track of your bookings in one place.",
    items: [
      { label: "Overview", href: "/dashboard" },
      { label: "My bookings", href: "/dashboard#bookings" },
      { label: "Search trips", href: "/#search-trips" },
      { label: "Account", href: "/dashboard#account" },
    ],
  },
  OPERATOR: {
    eyebrow: "Operator dashboard",
    title: "Run your routes with confidence.",
    description: "Manage your fleet, schedules, and seat inventory from one console.",
    items: [
      { label: "Overview", href: "/operator" },
      { label: "Buses", href: "/operator#buses" },
      { label: "Routes", href: "/operator#routes" },
      { label: "Trips", href: "/operator#trips" },
      { label: "Bookings", href: "/operator#bookings" },
    ],
  },
  ADMIN: {
    eyebrow: "Admin console",
    title: "Control who can access what.",
    description:
      "Assign Passenger, Operator, or Admin roles. Every new account starts as Passenger; only an admin can promote it.",
    items: [
      { label: "Overview", href: "/admin" },
      { label: "All users", href: "/admin/users" },
      { label: "Audit log", href: "/admin#audit", soon: true },
      { label: "Settings", href: "/admin#settings", soon: true },
    ],
  },
};
