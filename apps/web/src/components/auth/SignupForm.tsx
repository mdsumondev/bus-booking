"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signUp } from "@/lib/auth-client";

const INPUT_CLASS =
  "h-12 w-full rounded-xl border border-black/10 bg-[#fbfbf9] px-4 text-sm text-[#1a1d1b] outline-none transition placeholder:text-[#9aa29e] focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (!accepted) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    setBusy(true);
    try {
      const result = await signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim() || undefined,
      });

      if (result.error) {
        setError(result.error.message || "Unable to create your account.");
        return;
      }

      router.push("/signin?registered=1");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Check the demo database config and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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
          Full name
        </span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Tanvir Rahman"
          className={INPUT_CLASS}
        />
      </label>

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
        <span className="mb-2 flex items-center justify-between text-xs font-medium text-[#4e5853]">
          <span>Phone number</span>
          <span className="font-normal text-[#8a938e]">Optional</span>
        </span>
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="+880 1XXX-XXXXXX"
          className={INPUT_CLASS}
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-[#4e5853]">
            Password
          </span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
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

        <label className="block">
          <span className="mb-2 block text-xs font-medium text-[#4e5853]">
            Confirm password
          </span>
          <input
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Repeat password"
            className={INPUT_CLASS}
          />
        </label>
      </div>

      <label className="flex items-start gap-3 text-xs leading-5 text-[#5c6662]">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-black/20 accent-[#1f5f4f]"
        />
        <span>
          I agree to the Terms of Service and Privacy Policy.
        </span>
      </label>

      <button
        type="submit"
        disabled={busy}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1f5f4f] px-6 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#184b3f] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4]"
      >
        {busy ? "Creating account…" : "Create account"}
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

      <div className="rounded-xl border border-[#1f5f4f]/15 bg-[#eef4f1] px-4 py-3 text-xs leading-5 text-[#3c5a4f]">
        New accounts start as <span className="font-semibold">Passenger</span>.
        Operator and Admin roles are assigned by a platform administrator.
      </div>
    </form>
  );
}
