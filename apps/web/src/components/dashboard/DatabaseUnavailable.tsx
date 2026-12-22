import Link from "next/link";

export function DatabaseUnavailable() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      <p className="text-xs font-medium tracking-[0.2em] text-[#5f6a65] uppercase">
        Connection issue
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#18211d]">
        Database unavailable
      </h1>
      <p className="mt-3 text-sm leading-7 text-[#5c6662]">
        Start MongoDB or update{" "}
        <code className="font-mono text-[#1f5f4f]">MONGODB_URI</code> in{" "}
        <code className="font-mono text-[#1f5f4f]">apps/web/.env.local</code>, then
        refresh this page.
      </p>
      <Link
        href="/"
        className="mt-6 w-fit rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium text-[#1a1d1b] hover:bg-white"
      >
        Back to home
      </Link>
    </main>
  );
}
