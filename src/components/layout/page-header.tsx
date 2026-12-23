import type { ReactNode } from "react";
import { Atom } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  description,
  rightSlot,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  rightSlot?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-teal-700 to-emerald-800 p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8">
      {/* Ornamen kimia dekoratif */}
      <div className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full border border-white/15" />
      <div className="pointer-events-none absolute right-6 top-6 size-32 rounded-full border border-dashed border-white/15" />
      <div className="pointer-events-none absolute -bottom-20 right-1/4 size-56 rounded-full bg-white/10 blur-xl" />

      <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="space-y-2.5">
          {eyebrow && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur">
              <Atom className="size-3.5" />
              {eyebrow}
            </p>
          )}
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="max-w-3xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
              {description}
            </p>
          )}
        </div>

        {rightSlot ? (
          <div className="shrink-0">{rightSlot}</div>
        ) : (
          <div className="hidden shrink-0 items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur xl:flex">
            <div className="text-right">
              <p className="font-mono text-xs font-bold tracking-wider text-white">
                aA + bB ⇌ cC + dD
              </p>
              <p className="text-[11px] text-primary-foreground/75">
                Laju maju = Laju balik
              </p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
