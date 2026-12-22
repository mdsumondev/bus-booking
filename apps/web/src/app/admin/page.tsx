import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { DatabaseUnavailable } from "@/components/dashboard/DatabaseUnavailable";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { requireDashboardRole } from "@/lib/dashboard-session";
import { ensureDemoAdmin } from "@/lib/demo-admin";
import { getDb } from "@/lib/mongo";
import { ROLE_LABELS, isUserRole, type UserRole } from "@/lib/roles";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin dashboard · BusTicket",
  description: "Admin overview and access control for BusTicket.",
};

type UserDocument = {
  _id: { toString(): string };
  name?: string;
  email?: string;
  image?: string | null;
  role?: unknown;
  status?: string;
  createdAt?: Date;
};

export default async function AdminPage() {
  await connection();

  let bootstrapError: string | null = null;
  try {
    bootstrapError = await ensureDemoAdmin();
  } catch (error) {
    console.error("Demo admin bootstrap failed", error);
    bootstrapError = "Could not reach MongoDB. Check MONGODB_URI in apps/web/.env.local.";
  }

  const access = await requireDashboardRole("ADMIN", "/admin");
  if (access.unavailable) return <DatabaseUnavailable />;

  const db = await getDb();
  const [totalUsers, passengers, operators, admins, recentDocs] = await Promise.all([
    db.collection("user").countDocuments(),
    db.collection("user").countDocuments({ role: "PASSENGER" }),
    db.collection("user").countDocuments({ role: "OPERATOR" }),
    db.collection("user").countDocuments({ role: "ADMIN" }),
    db
      .collection("user")
      .find(
        {},
        {
          projection: {
            name: 1,
            email: 1,
            image: 1,
            role: 1,
            status: 1,
            createdAt: 1,
          },
        },
      )
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray() as unknown as Promise<UserDocument[]>,
  ]);

  const recentUsers = recentDocs.map((doc) => ({
    id: doc._id.toString(),
    name: doc.name || "Unnamed user",
    email: doc.email || "—",
    image: typeof doc.image === "string" ? doc.image : null,
    role: (isUserRole(doc.role) ? doc.role : "PASSENGER") as UserRole,
    status: typeof doc.status === "string" ? doc.status : null,
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : null,
  }));

  return (
    <DashboardShell role="ADMIN">
      {bootstrapError ? (
        <div
          role="status"
          className="mb-6 rounded-xl border border-[#e4c9a4] bg-[#fff8ed] px-4 py-3 text-sm text-[#7b531d]"
        >
          {bootstrapError}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total users", value: totalUsers },
          { label: "Passengers", value: passengers },
          { label: "Operators", value: operators },
          { label: "Admins", value: admins },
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

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1f5f4f]/20 bg-[#eef4f1] px-6 py-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#18211d]">
            Manage all users
          </h2>
          <p className="mt-1 text-sm text-[#5c6662]">
            Search, filter by role or status, and change any account between
            Passenger, Operator, and Admin.
          </p>
        </div>
        <Link
          href="/admin/users"
          className="rounded-full bg-[#1f5f4f] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#184b3f]"
        >
          Open all users
        </Link>
      </div>

      <section className="mt-8 overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-black/[0.06] px-6 py-5">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-[#18211d]">
              Recently created accounts
            </h2>
            <p className="mt-0.5 text-xs text-[#6a736e]">
              Newest {recentUsers.length} of {totalUsers} users.
            </p>
          </div>
          <Link
            href="/admin/users"
            className="text-sm font-medium text-[#1f5f4f] hover:underline"
          >
            View all
          </Link>
        </div>

        {recentUsers.length > 0 ? (
          <ul className="divide-y divide-black/[0.06]">
            {recentUsers.map((user) => (
              <li
                key={user.id}
                className="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar name={user.name} image={user.image} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#18211d]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#6a736e]">{user.email}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#eef4f1] px-3 py-1 text-xs font-medium text-[#1f5f4f]">
                  {ROLE_LABELS[user.role]}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-6 py-10 text-center text-sm text-[#6a736e]">
            No accounts found yet.
          </p>
        )}
      </section>
    </DashboardShell>
  );
}
