import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";
import { getAuthFeatures } from "@/lib/auth-features";
import { sendPasswordResetMail, sendVerificationMail } from "@/lib/mail";

const uri = process.env.MONGODB_URI;
const secret = process.env.BETTER_AUTH_SECRET;

if (!uri) {
  throw new Error("MONGODB_URI is required. Set it in apps/web/.env.local.");
}

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is required. Set it in apps/web/.env.local.");
}

const client = new MongoClient(uri);
const db = client.db(process.env.MONGODB_DB || "bus-booking");
const useTransactions = process.env.MONGODB_USE_TRANSACTIONS === "true";
const { mailEnabled, googleEnabled, facebookEnabled } = getAuthFeatures();

const socialProviders: {
  google?: { clientId: string; clientSecret: string };
  facebook?: { clientId: string; clientSecret: string };
} = {};

if (googleEnabled) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  };
}

if (facebookEnabled) {
  socialProviders.facebook = {
    clientId: process.env.FACEBOOK_CLIENT_ID!,
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
  };
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret,
  database: mongodbAdapter(db, useTransactions ? { client } : undefined),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: false,
    // Enforced only when mail delivery is configured, so local/demo signup stays usable.
    requireEmailVerification: mailEnabled,
    sendResetPassword: async ({ user, token }) => {
      await sendPasswordResetMail(user.email, token);
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: mailEnabled,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, token }) => {
      await sendVerificationMail(user.email, token);
    },
  },
  socialProviders,
  user: {
    additionalFields: {
      role: {
        type: ["PASSENGER", "OPERATOR", "ADMIN"],
        required: false,
        defaultValue: "PASSENGER",
        input: false,
      },
      status: {
        type: ["ACTIVE", "SUSPENDED"],
        required: false,
        defaultValue: "ACTIVE",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  plugins: [nextCookies()],
});
