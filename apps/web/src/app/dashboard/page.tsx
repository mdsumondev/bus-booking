import type { Metadata } from "next";
import Link from "next/link";
import { DatabaseUnavailable } from "@/components/dashboard/DatabaseUnavailable";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { requireDashboardRole } from "@/lib/dashboard-session";
import { ROLE_LABELS } from "@/lib/roles";

export const instant = false;

export const metadata: Metadata = {
  title: "Passenger dashboard · BusTicket",
  description: "Manage your BusTicket bookings and journeys.",
};

export default async function PassengerDashboardPage() {
  const access = await requireDashboardRole("PASSENGER", "/dashboard");
  if (access.unavailable) return <DatabaseUnavailable />;

  const { session } = access;
  const user = session.user;

  return (
    <DashboardShell role="PASSENGER">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Upcoming bookings", value: "0" },
          { label: "Confirmed tickets", value: "0" },
          { label: "Account status", value: user.status || "ACTIVE" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-black/[0.07] bg-white px-5 py-4"
          >
            <p className="text-xs font-medium tracking-wide text-[#6a736e] uppercase">
              {item.label}
            </p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#18211d]">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href="/#search-trips"
          className="rounded-full bg-[#1f5f4f] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#184b3f]"
        >
          Search trips
        </Link>
      </div>

      <section
        id="bookings"
        className="mt-8 scroll-mt-8 rounded-2xl border border-black/[0.07] bg-white p-6"
      >
        <h2 className="text-base font-semibold tracking-tight text-[#18211d]">
          My bookings
        </h2>
        <p className="mt-1 text-xs text-[#6a736e]">
          Your confirmed and upcoming tickets will appear here.
        </p>
        <div className="mt-5 rounded-xl border border-dashed border-black/15 bg-[#fafaf8] px-6 py-10 text-center">
          <p className="text-sm font-medium text-[#4e5853]">No bookings yet</p>
          <p className="mt-1 text-xs text-[#7b8480]">
            Seat booking is being connected to the backend. For now, explore the
            trips search on the home page.
          </p>
        </div>
      </section>

      <section
        id="account"
        className="mt-6 scroll-mt-8 rounded-2xl border border-black/[0.07] bg-white p-6"
      >
        <h2 className="text-base font-semibold tracking-tight text-[#18211d]">
          Account
        </h2>
        <div className="mt-4 flex items-center gap-4">
          <UserAvatar name={user.name} image={user.image} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#18211d]">
              {user.name}
            </p>
            <p className="truncate text-xs text-[#6a736e]">{user.email}</p>
            <span className="mt-1 inline-flex rounded-full bg-[#eef4f1] px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-[#1f5f4f] uppercase">
              {ROLE_LABELS.PASSENGER}
            </span>
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
