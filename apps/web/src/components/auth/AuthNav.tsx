"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABELS, ROLE_HOME, isUserRole } from "@/lib/roles";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { UserAvatar } from "@/components/auth/UserAvatar";

export function AuthNav() {
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  if (isPending || !session?.user) {
    return (
      <nav className="flex items-center gap-2 sm:gap-3" aria-label="Account">
        <Link
          href="/signin"
          className="rounded-full px-4 py-2 text-sm font-medium text-[#1a1d1b] transition-colors hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4]"
        >
          Sign in
        </Link>
        <Link
          href="/signup"
          className="rounded-full bg-[#1f5f4f] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#184b3f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4]"
        >
          Create account
        </Link>
      </nav>
    );
  }

  const user = session.user;
  const role = isUserRole(user.role) ? user.role : "PASSENGER";
  const displayName = user.name || "Account";

  const menuLinks = [
    { label: "Dashboard", href: ROLE_HOME[role] },
    ...(role === "ADMIN"
      ? [{ label: "All users", href: "/admin/users" }]
      : role === "OPERATOR"
        ? [
            { label: "Buses", href: "/operator#buses" },
            { label: "Trips", href: "/operator#trips" },
          ]
        : [
            { label: "My bookings", href: "/dashboard#bookings" },
            { label: "Search trips", href: "/#search-trips" },
          ]),
  ];

  return (
    <nav aria-label="Account" className="relative">
      <div
        ref={menuRef}
        className="relative"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Account menu for ${displayName}`}
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/80 p-1 pr-2.5 transition-colors hover:border-[#1f5f4f]/30 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4]"
        >
          <UserAvatar name={displayName} image={user.image} size="sm" />
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className={`h-3.5 w-3.5 text-[#5c6662] transition-transform ${open ? "rotate-180" : ""}`}
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.51a.75.75 0 0 1-1.08 0l-4.25-4.51a.75.75 0 0 1 .02-1.06Z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {open ? (
          <div
            role="menu"
            className="absolute right-0 top-full z-50 w-72 pt-2"
            onClick={() => setOpen(false)}
          >
            <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_24px_60px_-20px_rgba(26,29,27,0.24)]">
              <div className="flex items-center gap-3 border-b border-black/[0.06] px-4 py-4">
                <UserAvatar name={displayName} image={user.image} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#18211d]">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-[#6a736e]">{user.email}</p>
                  <span className="mt-1 inline-flex rounded-full bg-[#eef4f1] px-2 py-0.5 text-[10px] font-medium tracking-wide text-[#1f5f4f] uppercase">
                    {ROLE_LABELS[role]}
                  </span>
                </div>
              </div>

              <div className="p-2">
                {menuLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    className="flex items-center rounded-xl px-3 py-2.5 text-sm font-medium text-[#1a1d1b] transition-colors hover:bg-[#f3f7f5] hover:text-[#1f5f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="border-t border-black/[0.06] p-2">
                <SignOutButton className="flex w-full items-center rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#8f3524] transition-colors hover:bg-[#fff4f0] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f]" />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </nav>
  );
}
