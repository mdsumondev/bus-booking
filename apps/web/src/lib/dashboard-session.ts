import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isUserRole, ROLE_HOME, type UserRole } from "@/lib/roles";
import { getServerSession } from "@/lib/session";

type AuthSession = NonNullable<Awaited<ReturnType<typeof getServerSession>>>;

type DashboardAccess =
  | { unavailable: true }
  | { unavailable: false; session: AuthSession; role: UserRole };

export async function requireDashboardRole(
  allowed: UserRole | readonly UserRole[],
  callbackUrl: string,
): Promise<DashboardAccess> {
  await connection();

  let session;
  try {
    session = await getServerSession();
  } catch (error) {
    console.error("Failed to read session", error);
    return { unavailable: true };
  }

  if (!session?.user) {
    redirect(`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const role: UserRole = isUserRole(session.user.role) ? session.user.role : "PASSENGER";
  const roles = Array.isArray(allowed) ? allowed : [allowed];

  if (!roles.includes(role)) {
    redirect(ROLE_HOME[role]);
  }

  return { unavailable: false, session, role };
}
