import type { Metadata } from "next";
import { connection } from "next/server";
import { AdminUsersTable, type AdminUserRow } from "@/components/admin/AdminUsersTable";
import { DatabaseUnavailable } from "@/components/dashboard/DatabaseUnavailable";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireDashboardRole } from "@/lib/dashboard-session";
import { ensureDemoAdmin } from "@/lib/demo-admin";
import { getDb } from "@/lib/mongo";
import { isUserRole, type UserRole } from "@/lib/roles";

export const instant = false;

export const metadata: Metadata = {
  title: "All users · Admin · BusTicket",
  description: "Search, filter, and manage BusTicket user roles.",
};

type UserDocument = {
  _id: { toString(): string };
  name?: string;
  email?: string;
  phone?: string;
  image?: string | null;
  role?: unknown;
  status?: string;
  createdAt?: Date;
};

export default async function AdminUsersPage() {
  await connection();

  let bootstrapError: string | null = null;
  try {
    bootstrapError = await ensureDemoAdmin();
  } catch (error) {
    console.error("Demo admin bootstrap failed", error);
    bootstrapError = "Could not reach MongoDB. Check MONGODB_URI in apps/web/.env.local.";
  }

  const access = await requireDashboardRole("ADMIN", "/admin/users");
  if (access.unavailable) return <DatabaseUnavailable />;

  const db = await getDb();
  const docs = (await db
    .collection("user")
    .find(
      {},
      {
        projection: {
          name: 1,
          email: 1,
          phone: 1,
          image: 1,
          role: 1,
          status: 1,
          createdAt: 1,
        },
      },
    )
    .sort({ createdAt: -1 })
    .toArray()) as unknown as UserDocument[];

  const users: AdminUserRow[] = docs.map((doc) => ({
    id: doc._id.toString(),
    name: doc.name || "Unnamed user",
    email: doc.email || "—",
    phone: typeof doc.phone === "string" && doc.phone ? doc.phone : null,
    image: typeof doc.image === "string" && doc.image ? doc.image : null,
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

      <AdminUsersTable
        initialUsers={users}
        currentUserId={access.session.user.id}
      />
    </DashboardShell>
  );
}
