import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create account · BusTicket",
  description: "Create a BusTicket passenger account to book intercity buses across Bangladesh.",
};

export default function SignupPage() {
  return (
    <AuthLayout
      eyebrow="Join BusTicket"
      heading="Create your passenger account."
      subtitle="One account for every route. Sign up in a minute and keep your bookings in one calm place."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/signin"
            className="font-medium text-[#1f5f4f] underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthLayout>
  );
}
