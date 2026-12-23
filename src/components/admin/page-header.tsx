import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import type { ReactNode } from "react";

export function AdminPageHeader({
  title,
  description,
}: {
  title: string;
  description: ReactNode;
}) {
  return (
    <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-teal-700 to-emerald-800 p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8">
      <div className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full border border-white/15" />
      <div className="pointer-events-none absolute -bottom-16 right-1/4 size-48 rounded-full bg-white/10 blur-xl" />
      <div className="relative space-y-2">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur">
          <Shield className="size-3.5" />
          Panel Peneliti &amp; Guru
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-primary-foreground/85 sm:text-base">
          {description}
        </p>
      </div>
      <Link
        href="/admin"
        className="relative flex h-10 items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
      >
        <ArrowLeft className="size-4" /> Panel Admin
      </Link>
    </header>
  );
}
