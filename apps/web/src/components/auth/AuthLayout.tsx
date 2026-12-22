import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const AUTH_IMAGE =
  "https://images.unsplash.com/photo-1786545638379-2c556a8ab23b?auto=format&fit=crop&w=2000&q=85";

type AuthLayoutProps = {
  eyebrow: string;
  heading: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthLayout({
  eyebrow,
  heading,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f7f7f4] bg-[radial-gradient(ellipse_at_12%_10%,rgba(220,232,226,0.65),transparent_48%)]">
      <div className="mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.86fr)]">
        <div className="flex flex-col px-5 py-8 sm:px-10 sm:py-10 lg:px-14">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4]"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f5f4f] text-sm font-semibold text-white"
            >
              B
            </span>
            <span>
              <span className="block text-base font-semibold tracking-tight text-[#18211d]">
                BusTicket
              </span>
              <span className="block text-[11px] tracking-wide text-[#6a726e]">
                Bangladesh
              </span>
            </span>
          </Link>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10 sm:py-14">
            <p className="inline-flex items-center gap-3 text-[12px] font-medium tracking-[0.2em] text-[#5f6a65] uppercase">
              <span className="h-px w-7 bg-[#1f5f4f]/50" aria-hidden="true" />
              {eyebrow}
            </p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2.25rem,5vw,3.35rem)] leading-[1.03] tracking-[-0.03em] text-[#18211d]">
              {heading}
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#5c6662]">{subtitle}</p>

            <div className="mt-8">{children}</div>
            <div className="mt-6 text-sm text-[#5c6662]">{footer}</div>
          </div>

          <p className="text-xs text-[#7b8480]">
            © BusTicket · Multi-operator travel, made simple.
          </p>
        </div>

        <div className="relative hidden p-6 pl-0 lg:block">
          <div className="relative h-full min-h-[640px] overflow-hidden rounded-[2rem]">
            <Image
              src={AUTH_IMAGE}
              alt="A white modern intercity coach driving along a curved highway through green countryside"
              fill
              priority
              quality={85}
              sizes="42vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101814]/75 via-[#101814]/10 to-transparent" />
            <div className="absolute bottom-10 left-10 right-10 max-w-sm text-white">
              <p className="text-[11px] font-medium tracking-[0.22em] text-white/75 uppercase">
                Across Bangladesh
              </p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-3xl leading-tight tracking-tight">
                Every journey starts with a seat.
              </p>
              <p className="mt-2 text-sm leading-6 text-white/85">
                Dhaka · Chattogram · Sylhet · Cox&apos;s Bazar
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
