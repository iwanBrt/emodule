import { Suspense } from "react";
import type { Metadata } from "next";
import { FlaskConical, LockKeyhole, Shield } from "lucide-react";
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

export default function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-gradient-to-b from-secondary/50 via-background to-background px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto grid w-full max-w-4xl flex-1 items-center gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        {/* Panel identitas modul */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <FlaskConical className="size-3.5" />
            <span>Kimia Kelas XI SMA • Kurikulum Merdeka</span>
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              E-Modul Kesetimbangan Kimia
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              Bahan ajar digital interaktif untuk mempelajari konsep
              kesetimbangan dinamis, tetapan kesetimbangan{" "}
              <span className="font-medium text-foreground">
                K<sub>c</sub>
              </span>{" "}
              dan{" "}
              <span className="font-medium text-foreground">
                K<sub>p</sub>
              </span>
              , serta pergeseran kesetimbangan (asas Le Chatelier), dilengkapi
              pendamping belajar{" "}
              <span className="font-semibold text-primary">Tanya CHEM</span>.
            </p>
          </div>

          <div className="grid gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-1">
            <div className="flex items-start gap-3 rounded-xl border border-border/80 bg-card p-3.5">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                <Shield className="size-4" />
              </span>
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold text-foreground">
                  Privasi Siswa Terjaga
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Masuk siswa hanya menggunakan kode kelas, kode siswa, dan PIN
                  tanpa email pribadi, NIS, atau nama asli.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-border/80 bg-card p-3.5">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                <LockKeyhole className="size-4" />
              </span>
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold text-foreground">
                  Akses Terpisah 3 Peran
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Siswa hanya dapat mengakses data belajarnya sendiri. Validator
                  dan peneliti/guru memiliki ruang kerja terpisah.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Form Login 3 Peran */}
        <section aria-label="Formulir masuk">
          <Suspense
            fallback={
              <div className="h-[420px] w-full animate-pulse rounded-xl border border-border bg-card" />
            }
          >
            <LoginFormSection searchParams={searchParams} />
          </Suspense>
        </section>
      </div>

      <footer className="mx-auto mt-8 w-full max-w-4xl border-t border-border/70 pt-4 text-center text-xs text-muted-foreground">
        Pengembangan E-Modul Kesetimbangan Kimia • SMA Negeri 2 Percut Sei Tuan
        • TA 2026/2027
      </footer>
    </div>
  );
}
