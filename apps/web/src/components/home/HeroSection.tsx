"use client";

import Image from "next/image";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Fragment, useState } from "react";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1786545638379-2c556a8ab23b?auto=format&fit=crop&w=2400&q=85";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HEADLINE_LINES = [
  ["Your", "seat,"],
  ["ready", "for", "the", "road."],
];

const DESTINATIONS = [
  "Dhaka",
  "Chattogram",
  "Cox's Bazar",
  "Sylhet",
  "Rajshahi",
  "Khulna",
];

const FACTS = [
  { value: "120+", label: "Routes covered" },
  { value: "Verified", label: "Operator network" },
  { value: "BDT", label: "Transparent fares" },
];

function ChevronDownIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.51a.75.75 0 0 1-1.08 0l-4.25-4.51a.75.75 0 0 1 .02-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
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
  );
}

function MapPinIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 text-[#6b756f]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 text-[#6b756f]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M7 3v3M17 3v3M4.5 9h15" strokeLinecap="round" />
      <rect x="4" y="5" width="16" height="16" rx="2.5" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 text-[#6b756f]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" strokeLinecap="round" />
      <circle cx="9.5" cy="8" r="3" />
      <path d="M21 19v-1a4 4 0 0 0-3-3.87M16 5.13a3 3 0 0 1 0 5.75" strokeLinecap="round" />
    </svg>
  );
}

export function HeroSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const [from, setFrom] = useState("Dhaka");
  const [to, setTo] = useState("Cox's Bazar");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState("1");

  const fadeUp = (delay: number): Variants => ({
    hidden: { opacity: 0, y: reduceMotion ? 0 : 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.72,
        delay: reduceMotion ? 0 : delay,
        ease: EASE,
      },
    },
  });

  const wordReveal: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 26 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.68,
        delay: reduceMotion ? 0 : 0.08 + index * 0.075,
        ease: EASE,
      },
    }),
  };

  let wordIndex = 0;

  return (
    <section
      className="relative overflow-hidden bg-[#f7f7f4] bg-[radial-gradient(ellipse_at_18%_12%,rgba(220,232,226,0.65),transparent_52%)]"
      aria-label="Hero"
    >
      <div className="relative mx-auto grid w-full max-w-[1440px] lg:min-h-[calc(100svh-88px)] lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
        <div className="flex items-center px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16 xl:px-16">
          <div className="w-full max-w-2xl">
            <motion.p
              custom={0}
              variants={fadeUp(0)}
              initial="hidden"
              animate="visible"
              className="inline-flex items-center gap-3 text-[13px] font-medium tracking-[0.22em] text-[#5f6a65] uppercase"
            >
              <span className="h-px w-8 bg-[#1f5f4f]/50" aria-hidden="true" />
              Intercity travel, thoughtfully booked
            </motion.p>

            <h1 className="mt-6 font-[family-name:var(--font-display)] text-[clamp(2.5rem,6vw,4.8rem)] leading-[0.96] tracking-[-0.03em] text-[#18211d] text-balance">
              {HEADLINE_LINES.map((line, lineIdx) => (
                <span key={lineIdx} className="block">
                  {line.map((word, wordPosition) => {
                    const current = wordIndex++;
                    return (
                      <Fragment key={`${lineIdx}-${word}`}>
                        {wordPosition > 0 ? " " : null}
                        <motion.span
                          custom={current}
                          variants={wordReveal}
                          initial="hidden"
                          animate="visible"
                          className={`inline-block ${lineIdx === 1 ? "text-[#1f5f4f]" : ""}`}
                        >
                          {word}
                        </motion.span>
                      </Fragment>
                    );
                  })}
                </span>
              ))}
            </h1>

            <motion.p
              custom={0.42}
              variants={fadeUp(0.42)}
              initial="hidden"
              animate="visible"
              className="mt-6 max-w-xl text-base leading-8 text-[#5c6662] sm:text-[1.0625rem]"
            >
              Compare trusted operators, choose the seat you want, and book bus
              tickets across Bangladesh with clear fares and real availability.
              Travel planning should feel this calm.
            </motion.p>

            <motion.div
              custom={0.5}
              variants={fadeUp(0.5)}
              initial="hidden"
              animate="visible"
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.a
                href="#search-trips"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="group inline-flex items-center gap-2 rounded-full bg-[#1f5f4f] px-7 py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#184b3f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4]"
              >
                Search trips
                <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRightIcon />
                </span>
              </motion.a>
              <motion.a
                href="#search-trips"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="inline-flex items-center gap-2 rounded-full border border-[#1a1d1b]/15 px-7 py-3.5 text-sm font-medium text-[#1a1d1b] transition-colors duration-200 hover:border-[#1a1d1b]/30 hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f7f4]"
              >
                Plan a trip
              </motion.a>
            </motion.div>

            <motion.div
              custom={0.58}
              variants={fadeUp(0.58)}
              initial="hidden"
              animate="visible"
              className="mt-10"
            >
              <form
                id="search-trips"
                className="rounded-[1.75rem] border border-black/[0.07] bg-white/90 p-4 shadow-[0_20px_60px_-20px_rgba(26,29,27,0.18)] backdrop-blur-sm sm:p-5"
                onSubmit={(event) => {
                  event.preventDefault();
                }}
                aria-label="Search bus trips"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#1a1d1b]">
                    Plan your journey
                  </p>
                  <p className="text-xs tracking-wide text-[#6b756f]">
                    Live availability &amp; fares coming soon
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_minmax(0,0.9fr)_minmax(0,0.72fr)_auto]">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#5f6763]">
                      From
                    </span>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                        <MapPinIcon />
                      </span>
                      <select
                        id="from"
                        value={from}
                        onChange={(event) => setFrom(event.target.value)}
                        className="h-12 w-full appearance-none rounded-xl border border-black/10 bg-[#fbfbf9] py-2 pr-10 pl-10 text-sm text-[#1a1d1b] outline-none transition focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10"
                        name="from"
                      >
                        {DESTINATIONS.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7a8480]">
                        <ChevronDownIcon />
                      </span>
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#5f6763]">
                      To
                    </span>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                        <MapPinIcon />
                      </span>
                      <select
                        value={to}
                        onChange={(event) => setTo(event.target.value)}
                        className="h-12 w-full appearance-none rounded-xl border border-black/10 bg-[#fbfbf9] py-2 pr-10 pl-10 text-sm text-[#1a1d1b] outline-none transition focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10"
                        name="to"
                      >
                        {DESTINATIONS.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7a8480]">
                        <ChevronDownIcon />
                      </span>
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#5f6763]">
                      Journey date
                    </span>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                        <CalendarIcon />
                      </span>
                      <input
                        type="date"
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                        className="h-12 w-full rounded-xl border border-black/10 bg-[#fbfbf9] py-2 pr-3 pl-10 text-sm text-[#1a1d1b] outline-none transition focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10"
                        name="date"
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#5f6763]">
                      Passengers
                    </span>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                        <UsersIcon />
                      </span>
                      <select
                        value={passengers}
                        onChange={(event) => setPassengers(event.target.value)}
                        className="h-12 w-full appearance-none rounded-xl border border-black/10 bg-[#fbfbf9] py-2 pr-10 pl-10 text-sm text-[#1a1d1b] outline-none transition focus:border-[#1f5f4f]/50 focus:ring-2 focus:ring-[#1f5f4f]/10"
                        name="passengers"
                      >
                        {["1", "2", "3", "4"].map((count) => (
                          <option key={count} value={count}>
                            {count} {count === "1" ? "person" : "people"}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7a8480]">
                        <ChevronDownIcon />
                      </span>
                    </div>
                  </label>

                  <div className="flex items-end">
                    <motion.button
                      type="submit"
                      whileHover={reduceMotion ? undefined : { y: -1 }}
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      transition={{ duration: 0.18, ease: EASE }}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1f5f4f] px-6 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#184b3f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f4f] focus-visible:ring-offset-2 sm:min-w-[140px]"
                    >
                      Search
                      <ArrowRightIcon />
                    </motion.button>
                  </div>
                </div>
              </form>
            </motion.div>

            <motion.div
              custom={0.68}
              variants={fadeUp(0.68)}
              initial="hidden"
              animate="visible"
              className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t border-black/[0.08] pt-6"
            >
              {FACTS.map((fact) => (
                <div key={fact.label} className="min-w-[120px]">
                  <p className="text-sm font-semibold tracking-tight text-[#1a1d1b]">
                    {fact.value}
                  </p>
                  <p className="mt-1 text-sm text-[#6a726e]">{fact.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 1.1,
            delay: reduceMotion ? 0 : 0.16,
            ease: EASE,
          }}
          className="relative min-h-[420px] p-3 sm:min-h-[560px] sm:p-5 lg:min-h-0 lg:p-6 lg:pl-0"
        >
          <div className="relative h-full min-h-[400px] overflow-hidden rounded-[2rem] lg:rounded-l-[2.25rem] lg:rounded-r-none">
            <Image
              src={HERO_IMAGE}
              alt="A white modern intercity coach driving along a curved highway through green countryside"
              fill
              priority
              quality={85}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101814]/75 via-[#101814]/15 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#18211d]/20 via-transparent to-transparent lg:from-[#18211d]/25" />

            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.75,
                delay: reduceMotion ? 0 : 0.8,
                ease: EASE,
              }}
              className="absolute bottom-7 left-6 right-6 max-w-md sm:bottom-10 sm:left-10"
            >
              <p className="text-[11px] font-medium tracking-[0.22em] text-white/75 uppercase">
                The open road, simplified
              </p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-3xl leading-tight tracking-tight text-white sm:text-[2.1rem]">
                Intercity travel, better booked.
              </p>
              <p className="mt-2 text-sm leading-6 text-white/85">
                Dhaka · Chattogram · Sylhet · Cox&apos;s Bazar
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
