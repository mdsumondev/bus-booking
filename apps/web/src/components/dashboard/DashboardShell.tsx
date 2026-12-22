"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AuthNav } from "@/components/auth/AuthNav";
import { DASHBOARD_NAV } from "@/lib/dashboard-nav";
import { ROLE_LABELS, type UserRole } from "@/lib/roles";

type DashboardShellProps = {
  role: UserRole;
  children: ReactNode;
};

export function DashboardShell({
  role,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const config = DASHBOARD_NAV[role];

  return (
    <div className="min-h-screen bg-[#f7f7f4] bg-[radial-gradient(ellipse_at_12%_10%,rgba(220,232,226,0.65),transparent_48%)]">
      <header className="relative z-20 border-b border-black/[0.06] bg-[#f7f7f4]/90">
        <div className="mx-auto flex h-[88px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12 xl:px-16">
          <Link href="/" className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f5f4f] text-sm font-semibold text-white"
            >
              B
            </span>
            <span>
              <span className="block text-base font-semibold tracking-tight text-[#18211d]">
                BusTicket
              </span>
              <span className="block text-[11px] tracking-wide text-[#6a726e]">
                {ROLE_LABELS[role]} dashboard
              </span>
            </span>
          </Link>
          <AuthNav />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="border-b border-black/[0.06] px-5 py-4 lg:min-h-[calc(100svh-88px)] lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
          <p className="hidden text-[11px] font-medium tracking-[0.2em] text-[#8a938e] uppercase lg:block">
            Navigation
          </p>
          <nav
            aria-label="Dashboard navigation"
            className="flex gap-2 overflow-x-auto pb-1 lg:mt-4 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {config.items.map((item) => {
              const itemPath = item.href.split("#")[0] || pathname;
              const isActive = itemPath === pathname;

              if (item.soon) {
                return (
                  <span
                    key={item.label}
                    aria-disabled="true"
                    className="inline-flex shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm text-[#9aa29e] lg:w-full"
                  >
                    {item.label}
                    <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-medium">
                      Soon
                    </span>
                  </span>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] lg:w-full ${
                    isActive
                      ? "bg-[#1f5f4f] text-white"
                      : "text-[#4e5853] hover:bg-white/80 hover:text-[#18211d]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-10 xl:px-16">
          <p className="inline-flex items-center gap-3 text-[12px] font-medium tracking-[0.2em] text-[#5f6a65] uppercase">
            <span className="h-px w-7 bg-[#1f5f4f]/50" aria-hidden="true" />
            {config.eyebrow}
          </p>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] leading-tight tracking-[-0.03em] text-[#18211d]">
            {config.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-[#5c6662]">
            {config.description}
          </p>

          <div className="mt-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
