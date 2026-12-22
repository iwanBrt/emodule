import { Suspense } from "react";
import type { Metadata } from "next";
import { FlaskConical, LockKeyhole, Shield, Sparkles } from "lucide-react";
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
  {
    icon: Shield,
    title: "Privasi siswa terjaga",
    desc: "Cukup kode kelas, kode siswa, dan PIN — tanpa data pribadi.",
  },
  {
    icon: LockKeyhole,
    title: "Akses terpisah 3 peran",
    desc: "Siswa, validator, dan peneliti/guru punya ruang kerja sendiri.",
  },
  {
    icon: Sparkles,
    title: "Pendamping belajar CHEM",
    desc: "Bantuan langkah demi langkah di materi, LKPD, dan latihan.",
  },
] as const;

export default function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-8 sm:px-6">
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/5 md:grid md:grid-cols-2">
        {/* Panel brand */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground md:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-white/5"
          />

          <div className="relative flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
              <FlaskConical className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">E-Modul Kimia</p>
              <p className="text-xs opacity-80">Kelas XI SMA • Fase F</p>
            </div>
          </div>

          <div className="relative space-y-4">
            <h1 className="text-3xl leading-tight font-bold tracking-tight">
              Kesetimbangan Kimia
            </h1>
            <p className="text-base leading-relaxed opacity-90">
              Pelajari kesetimbangan dinamis, tetapan K<sub>c</sub> dan K
              <sub>p</sub>, serta asas Le Chatelier secara interaktif.
            </p>
          </div>

          <ul className="relative space-y-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <li key={f.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{f.title}</p>
                    <p className="text-xs leading-relaxed opacity-80">
                      {f.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Panel form */}
        <section
          aria-label="Formulir masuk"
          className="flex flex-col justify-center px-6 py-10 sm:px-10"
        >
          {/* Brand ringkas untuk layar HP */}
          <div className="mb-8 flex items-center gap-2.5 md:hidden">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <FlaskConical className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-foreground">
                E-Modul Kesetimbangan Kimia
              </p>
              <p className="text-xs text-muted-foreground">
                Kelas XI SMA • Tanya CHEM
              </p>
            </div>
          </div>

          <div className="mx-auto w-full max-w-sm">
            <Suspense
              fallback={
                <div className="h-[420px] w-full animate-pulse rounded-xl bg-muted" />
              }
            >
              <LoginFormSection searchParams={searchParams} />
            </Suspense>
          </div>

          <p className="mt-10 text-center text-xs text-muted-foreground">
            SMA Negeri 2 Percut Sei Tuan • TA 2026/2027
          </p>
        </section>
      </div>
    </div>
  );
}
