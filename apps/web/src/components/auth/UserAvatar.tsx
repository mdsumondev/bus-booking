"use client";

/* eslint-disable @next/next/no-img-element -- avatar URLs can be user-provided/external; avoid server-side image proxying */
import { useState } from "react";

type UserAvatarProps = {
  name: string;
  image?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE_CLASSES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
} as const;

function getInitial(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toUpperCase() : "?";
}

export function UserAvatar({
  name,
  image,
  size = "md",
  className = "",
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = typeof image === "string" && image.trim() ? image.trim() : null;
  const showImage = src !== null && failedSrc !== src;

  const base = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1f5f4f] font-semibold text-white ring-1 ring-black/[0.08] ${SIZE_CLASSES[size]} ${className}`;

  if (showImage) {
    return (
      <img
        src={src}
        alt={name || "User avatar"}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={`${base} object-cover`}
      />
    );
  }

  return (
    <span aria-label={name || "User avatar"} className={base}>
      {getInitial(name)}
    </span>
  );
}
