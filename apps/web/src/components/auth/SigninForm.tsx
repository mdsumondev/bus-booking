"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "@/lib/auth-client";
import { ROLE_HOME, isUserRole } from "@/lib/roles";

const INPUT_CLASS =
  "h-12 w-full rounded-xl border border-black/10 bg-[#fbfbf9] px-4 text-sm text-[#1a1d1b] outline-none transition placeholder:text-[#9aa29e] focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10";

function safeCallbackUrl(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes(":\\")) {
    return null;
  }
  return value;
}

export function SigninForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "1";
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const result = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        return;
      }

      const role = result.data?.user?.role;
      const home = isUserRole(role) ? ROLE_HOME[role] : ROLE_HOME.PASSENGER;
      const target = callbackUrl ?? home;
      router.replace(target);
      router.refresh();
    } catch {
      setError("Unable to reach the server. Check the demo database config and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {registered ? (
        <div
          role="status"
          className="rounded-xl border border-[#1f5f4f]/25 bg-[#eef4f1] px-4 py-3 text-sm leading-6 text-[#235343]"
        >
          Account created. Sign in with your email and password to continue.
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-[#e4b7ac] bg-[#fff4f0] px-4 py-3 text-sm leading-6 text-[#8f3524]"
        >
          {error}
        </div>
      ) : null}

      <label className="block">
        <span className="mb-2 block text-xs font-medium text-[#4e5853]">
          Email address
        </span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className={INPUT_CLASS}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-medium text-[#4e5853]">
          Password
        </span>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            className={`${INPUT_CLASS} pr-16`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5c6662] transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f]"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </label>

      <button
        type="submit"
        disabled={busy}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1f5f4f] px-6 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#184b3f] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4]"
      >
        {busy ? "Signing in…" : "Sign in"}
        {!busy ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M5 12h14" strokeLinecap="round" />
            <path d="m13 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </button>

      <div className="rounded-xl border border-black/[0.07] bg-white/75 px-4 py-3 text-xs leading-5 text-[#69736e]">
        Demo admin sign-in uses the credentials from{" "}
        <code className="font-mono text-[11px] text-[#3c5a4f]">apps/web/.env.local</code>{" "}
        once the demo bootstrap has run on the admin page.
      </div>
    </form>
  );
}
