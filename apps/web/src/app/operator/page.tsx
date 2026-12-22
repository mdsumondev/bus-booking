import type { Metadata } from "next";
import { DatabaseUnavailable } from "@/components/dashboard/DatabaseUnavailable";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireDashboardRole } from "@/lib/dashboard-session";

export const instant = false;

export const metadata: Metadata = {
  title: "Operator dashboard · BusTicket",
  description: "Manage operator buses, routes, trips, and bookings.",
};

const SECTIONS = [
  {
    id: "buses",
    title: "Buses",
    description: "Your fleet, seat layouts, and vehicle details.",
  },
  {
    id: "routes",
    title: "Routes",
    description: "Origin, destination, stops, and schedules.",
  },
  {
    id: "trips",
    title: "Trips",
    description: "Departures, seat inventory, and fares.",
  },
  {
    id: "bookings",
    title: "Bookings",
    description: "Passenger manifests and boarding validation.",
  },
];

export default async function OperatorDashboardPage() {
  const access = await requireDashboardRole("OPERATOR", "/operator");
  if (access.unavailable) return <DatabaseUnavailable />;

  return (
    <DashboardShell role="OPERATOR">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Buses", value: "0" },
          { label: "Scheduled trips", value: "0" },
          { label: "Bookings", value: "0" },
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

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-8 rounded-2xl border border-black/[0.07] bg-white p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-[#18211d]">
                  {section.title}
                </h2>
                <p className="mt-1 text-xs text-[#6a736e]">{section.description}</p>
              </div>
              <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[10px] font-medium text-[#7b8480] uppercase">
                Soon
              </span>
            </div>
            <div className="mt-5 rounded-xl border border-dashed border-black/15 bg-[#fafaf8] px-4 py-8 text-center text-xs text-[#7b8480]">
              Connected operator data will appear here once the fleet and trip
              modules are wired up.
            </div>
          </section>
        ))}
      </div>
    </DashboardShell>
  );
}
