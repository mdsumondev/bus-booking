import { AuthNav } from "@/components/auth/AuthNav";
import { HeroSection } from "@/components/home/HeroSection";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <header className="relative z-10 border-b border-black/[0.06] bg-[#f7f7f4]/90">
        <div className="mx-auto flex h-[88px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f5f4f] text-sm font-semibold text-white"
            >
              B
            </span>
            <div>
              <p className="text-base font-semibold tracking-tight text-[#18211d]">
                BusTicket
              </p>
              <p className="text-[11px] tracking-wide text-[#6a726e]">
                Bangladesh
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <a
              href="#search-trips"
              className="hidden rounded-full border border-[#1a1d1b]/15 px-5 py-2.5 text-sm font-medium text-[#1a1d1b] transition-colors hover:border-[#1a1d1b]/30 hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4] md:inline-flex"
            >
              Book a seat
            </a>
            <AuthNav />
          </div>
        </div>
      </header>

      <HeroSection />
    </main>
  );
}
