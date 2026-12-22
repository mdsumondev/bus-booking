import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongo";

/**
 * Demo-only bootstrap: creates/promotes a single admin from local env vars
 * when the database has no ADMIN users. Disable with DEMO_BOOTSTRAP_ADMIN=false.
 */
export async function ensureDemoAdmin(): Promise<string | null> {
  if (process.env.DEMO_BOOTSTRAP_ADMIN !== "true") {
    return null;
  }

  const email = process.env.DEMO_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.DEMO_ADMIN_PASSWORD;

  if (!email || !password) {
    return "Demo admin bootstrap is enabled but DEMO_ADMIN_EMAIL or DEMO_ADMIN_PASSWORD is missing.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    return "Demo admin bootstrap skipped: DEMO_ADMIN_EMAIL must be a valid email address and DEMO_ADMIN_PASSWORD at least 8 characters.";
  }

  const db = await getDb();
  const users = db.collection("user");

  const adminCount = await users.countDocuments({ role: "ADMIN" });
  if (adminCount > 0) {
    return null;
  }

  const existing = await users.findOne({ email });
  if (existing) {
    await users.updateOne(
      { _id: existing._id },
      { $set: { role: "ADMIN", status: "ACTIVE", roleUpdatedAt: new Date() } },
    );
    return null;
  }

  await auth.api.signUpEmail({
    body: {
      name: "Demo Admin",
      email,
      password,
    },
  });

  await users.updateOne(
    { email },
    { $set: { role: "ADMIN", status: "ACTIVE", roleUpdatedAt: new Date() } },
  );

  return null;
}
