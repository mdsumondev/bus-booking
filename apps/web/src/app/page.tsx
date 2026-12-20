export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="border-b border-black/10 bg-white/90 backdrop-blur dark:border-white/10 dark:bg-black/90">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <p className="text-lg font-semibold tracking-tight">BusTicket</p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Bangladesh</p>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-20">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Multi-operator platform
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Book bus tickets across Bangladesh with confidence.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg">
          Search routes, choose seats, and manage trips in one place. Passenger, operator,
          and admin experiences will be built on this foundation.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
            <h2 className="text-base font-medium">Passengers</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Find trips, reserve seats, and get confirmed tickets.
            </p>
          </div>
          <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
            <h2 className="text-base font-medium">Operators</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Manage buses, routes, schedules, and bookings.
            </p>
          </div>
          <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
            <h2 className="text-base font-medium">Admins</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Oversee operators, payments, and platform operations.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
