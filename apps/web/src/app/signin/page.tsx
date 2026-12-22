import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SigninForm } from "@/components/auth/SigninForm";

export const metadata: Metadata = {
  title: "Sign in · BusTicket",
  description: "Sign in to your BusTicket account to manage bookings and trips.",
};

export default function SigninPage() {
  return (
    <AuthLayout
      eyebrow="Welcome back"
      heading="Good to see you again."
      subtitle="Sign in to pick up where you left off — your seats, trips, and tickets stay close."
      footer={
        <>
          New to BusTicket?{" "}
          <Link
            href="/signup"
            className="font-medium text-[#1f5f4f] underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-black/[0.06] bg-white/60" />
        }
      >
        <SigninForm />
      </Suspense>
    </AuthLayout>
  );
}
