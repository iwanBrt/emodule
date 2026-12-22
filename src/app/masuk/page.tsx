import { Suspense } from "react";
import type { Metadata } from "next";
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
    <div className="flex min-h-screen flex-col justify-between bg-background px-4 py-8 sm:px-6">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          E-Modul Kesetimbangan Kimia
        </span>
        <span>Kelas XI SMA</span>
      </header>

      <main className="mx-auto my-12 w-full max-w-sm">
        <div className="mb-8 space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Masuk
          </h1>
          <p className="text-sm text-muted-foreground">
            Gunakan kode kelas, kode akun, dan PIN/sandi yang dibagikan tanpa
            data pribadi.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-72 w-full animate-pulse rounded-md bg-muted" />
          }
        >
          <LoginFormSection searchParams={searchParams} />
        </Suspense>
      </main>

      <footer className="mx-auto w-full max-w-4xl text-center text-xs text-muted-foreground">
        SMA Negeri 2 Percut Sei Tuan • Pendidikan Kimia Unimed • TA 2026/2027
      </footer>
    </div>
  );
}
