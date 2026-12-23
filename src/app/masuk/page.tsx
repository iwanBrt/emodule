import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Atom,
  BookOpenCheck,
  ClipboardList,
  FlaskConical,
  Sparkles,
  Zap,
} from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Masuk",
  description:
    "Halaman masuk E-Modul Kesetimbangan Kimia untuk Siswa, Validator, dan Admin.",
};

async function LoginFormSection({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const nextRaw = Array.isArray(resolved.next)
    ? resolved.next[0]
    : resolved.next;

  return (
    <LoginForm
      nextPath={nextRaw ?? null}
      supabaseConfigured={isSupabaseConfigured()}
    />
  );
}

const FEATURES = [
  { icon: BookOpenCheck, label: "4 Submateri Interaktif & Rumus KaTeX" },
  { icon: ClipboardList, label: "LKPD Kelompok Berbasis PBL" },
  { icon: Sparkles, label: "Pendamping Belajar Tanya CHEM" },
  { icon: Zap, label: "Kuis Umpan Balik Langsung & Evaluasi" },
] as const;

export default function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary/12 via-background to-emerald-500/10 px-4 py-8 sm:px-6 lg:px-10">
      {/* Ornamen latar */}
      <div className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 size-[28rem] rounded-full bg-emerald-500/15 blur-3xl" />

      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-3xl border border-border/70 bg-card shadow-2xl shadow-primary/15 lg:grid-cols-12">
        {/* Panel Brand Kimia */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary via-teal-700 to-emerald-800 p-10 text-primary-foreground lg:col-span-6 lg:flex">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute right-6 top-6 size-40 rounded-full border border-dashed border-white/15" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-white/10 blur-xl" />

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15 shadow-inner backdrop-blur">
                <FlaskConical className="size-6" />
              </span>
              <div>
                <p className="text-sm font-bold tracking-tight">
                  Kimia Kelas XI SMA
                </p>
                <p className="text-xs text-primary-foreground/75">
                  Kurikulum Merdeka · Fase F
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs font-semibold backdrop-blur">
              <Atom className="size-3.5" />
              N₂ + 3H₂ ⇌ 2NH₃
            </span>
          </div>

          <div className="relative my-8 space-y-5">
            <h2 className="text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
              E-Modul Kesetimbangan Kimia
            </h2>
            <p className="text-sm leading-relaxed text-primary-foreground/85 xl:text-base">
              Pelajari konsep kesetimbangan dinamis, tetapan K<sub>c</sub> dan K
              <sub>p</sub>, hingga pergeseran asas Le Chatelier secara
              terstruktur, interaktif, dan menyenangkan.
            </p>

            <ul className="grid gap-2.5 pt-2 sm:grid-cols-2">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <li
                    key={f.label}
                    className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-3 text-xs font-medium backdrop-blur"
                  >
                    <Icon className="size-4 shrink-0 text-emerald-200" />
                    <span>{f.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="relative text-xs text-primary-foreground/75">
            SMA Negeri 2 Percut Sei Tuan • Pendidikan Kimia Unimed • TA
            2026/2027
          </p>
        </aside>

        {/* Panel Form Login */}
        <main className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 xl:p-12">
          <div className="mb-7 space-y-2">
            <div className="mb-3 flex items-center gap-2.5 text-primary lg:hidden">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <FlaskConical className="size-5" />
              </span>
              <span className="text-sm font-bold">
                E-Modul Kesetimbangan Kimia
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Selamat datang 👋
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Pilih peran akun lalu masuk menggunakan kode kelas, kode akun, dan
              PIN/sandi yang dibagikan tanpa data pribadi.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-72 w-full animate-pulse rounded-2xl bg-muted" />
            }
          >
            <LoginFormSection searchParams={searchParams} />
          </Suspense>

          <p className="mt-8 text-center text-xs text-muted-foreground lg:hidden">
            SMA Negeri 2 Percut Sei Tuan • Pendidikan Kimia Unimed • TA
            2026/2027
          </p>
        </main>
      </div>
    </div>
  );
}
