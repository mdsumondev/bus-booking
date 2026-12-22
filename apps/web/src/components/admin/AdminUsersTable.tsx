"use client";

import { useMemo, useState } from "react";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { ROLE_LABELS, USER_ROLES, isUserRole, type UserRole } from "@/lib/roles";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  role: UserRole;
  status: string | null;
  createdAt: string | null;
};

type AdminUsersTableProps = {
  initialUsers: AdminUserRow[];
  currentUserId: string;
};

const ROLE_BADGE: Record<UserRole, string> = {
  PASSENGER: "bg-[#f1f3f1] text-[#4b5751]",
  OPERATOR: "bg-[#e7f0f9] text-[#21527d]",
  ADMIN: "bg-[#e7f2ed] text-[#1f5f4f]",
};

export function AdminUsersTable({
  initialUsers,
  currentUserId,
}: AdminUsersTableProps) {
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "SUSPENDED">(
    "ALL",
  );
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const counts = users.reduce(
    (acc, user) => {
      acc[user.role] += 1;
      return acc;
    },
    { PASSENGER: 0, OPERATOR: 0, ADMIN: 0 },
  );

  const filteredUsers = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter !== "ALL" && user.role !== roleFilter) return false;
      if (statusFilter !== "ALL" && user.status !== statusFilter) return false;
      if (!needle) return true;
      return [user.name, user.email, user.phone || ""]
        .some((field) => field.toLowerCase().includes(needle));
    });
  }, [users, query, roleFilter, statusFilter]);

  const hasFilters =
    query.trim().length > 0 || roleFilter !== "ALL" || statusFilter !== "ALL";

  function clearFilters() {
    setQuery("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  }

  async function updateRole(id: string, role: UserRole) {
    setNotice(null);
    setRowErrors((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    setPendingIds((current) => [...current, id]);

    try {
      const response = await fetch(`/api/admin/users/${id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        user?: { id: string; role: UserRole };
      };

      if (!response.ok || !payload.user) {
        setRowErrors((current) => ({
          ...current,
          [id]: payload.error || "Could not update role.",
        }));
        return;
      }

      setUsers((current) =>
        current.map((user) =>
          user.id === id ? { ...user, role: payload.user!.role } : user,
        ),
      );
      setNotice("Role updated.");
    } catch {
      setRowErrors((current) => ({
        ...current,
        [id]: "Network error while updating role.",
      }));
    } finally {
      setPendingIds((current) => current.filter((pendingId) => pendingId !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total users", value: users.length },
          { label: "Passengers", value: counts.PASSENGER },
          { label: "Operators", value: counts.OPERATOR },
          { label: "Admins", value: counts.ADMIN },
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

      {notice ? (
        <div
          role="status"
          className="rounded-xl border border-[#1f5f4f]/25 bg-[#eef4f1] px-4 py-3 text-sm text-[#235343]"
        >
          {notice}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
        <div className="flex flex-col gap-4 border-b border-black/[0.06] px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#18211d]">
                All users
              </h2>
              <p className="mt-0.5 text-xs text-[#6a736e]">
                Showing {filteredUsers.length} of {users.length} accounts. Role
                changes take effect on the next request.
              </p>
            </div>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full border border-black/10 px-3 py-1.5 text-xs font-medium text-[#5c6662] transition-colors hover:bg-[#fafaf8]"
              >
                Clear filters
              </button>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
            <label className="block">
              <span className="sr-only">Search users</span>
              <div className="relative">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a938e]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <circle cx="9" cy="9" r="5.5" />
                  <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name, email, or phone…"
                  className="h-11 w-full rounded-xl border border-black/10 bg-[#fbfbf9] pr-4 pl-10 text-sm text-[#1a1d1b] outline-none transition placeholder:text-[#9aa29e] focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10"
                />
              </div>
            </label>

            <label className="block">
              <span className="sr-only">Filter by role</span>
              <select
                value={roleFilter}
                onChange={(event) => {
                  const value = event.target.value;
                  setRoleFilter(value === "ALL" ? "ALL" : (value as UserRole));
                }}
                className="h-11 w-full rounded-xl border border-black/10 bg-[#fbfbf9] px-3 text-sm text-[#1a1d1b] outline-none transition focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10"
              >
                <option value="ALL">All roles</option>
                {USER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="sr-only">Filter by status</span>
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as "ALL" | "ACTIVE" | "SUSPENDED",
                  )
                }
                className="h-11 w-full rounded-xl border border-black/10 bg-[#fbfbf9] px-3 text-sm text-[#1a1d1b] outline-none transition focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="bg-[#fafaf8] text-xs font-medium tracking-wide text-[#6a736e] uppercase">
              <tr>
                <th className="px-6 py-3">Account</th>
                <th className="px-6 py-3">Current role</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Joined</th>
                <th className="px-6 py-3 text-right">Change role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {filteredUsers.map((user) => {
                const isPending = pendingIds.includes(user.id);
                const isSelf = user.id === currentUserId;
                const rowError = rowErrors[user.id];

                return (
                  <tr key={user.id} className="align-middle">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={user.name}
                          image={user.image}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#18211d]">
                            {user.name}
                            {isSelf ? (
                              <span className="ml-2 text-xs font-normal text-[#6a736e]">
                                (you)
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6a736e]">
                            {user.email}
                          </p>
                          {user.phone ? (
                            <p className="mt-0.5 text-xs text-[#8a938e]">
                              {user.phone}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${ROLE_BADGE[user.role]}`}
                      >
                        {ROLE_LABELS[user.role]}
                      </span>
                      {rowError ? (
                        <p role="alert" className="mt-2 text-xs text-[#8f3524]">
                          {rowError}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-6 py-4 text-xs text-[#5c6662]">
                      {user.status || "—"}
                    </td>
                    <td className="px-6 py-4 text-xs text-[#6a736e]">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            timeZone: "Asia/Dhaka",
                          })
                        : "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select
                        aria-label={`Change role for ${user.name}`}
                        value={user.role}
                        disabled={isPending}
                        onChange={(event) => {
                          const nextRole = event.target.value;
                          if (isUserRole(nextRole)) {
                            void updateRole(user.id, nextRole);
                          }
                        }}
                        className="h-10 rounded-xl border border-black/10 bg-[#fbfbf9] px-3 text-sm text-[#1a1d1b] outline-none transition focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10 disabled:cursor-wait disabled:opacity-60"
                      >
                        {USER_ROLES.map((role) => (
                          <option
                            key={role}
                            value={role}
                            disabled={isSelf && role !== "ADMIN"}
                          >
                            {ROLE_LABELS[role]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#6a736e]">
                    {hasFilters
                      ? "No users match your search or filters."
                      : "No users found yet. Create an account from the signup page to see it here."}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
