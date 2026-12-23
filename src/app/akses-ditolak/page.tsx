import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDefaultHomeForRole } from "@/lib/auth/constants";
import { getCurrentSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Akses Ditolak",
};

async function AksesDitolakContent() {
  const user = await getCurrentSessionUser();
  const returnHref = user ? getDefaultHomeForRole(user.role) : "/masuk";
  const returnLabel = user ? "Kembali ke Beranda" : "Ke Halaman Masuk";

  return (
    <div className="relative flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-border bg-card p-8 text-center shadow-2xl shadow-primary/10 sm:p-10">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="size-7" />
      </span>
      <div className="space-y-2">
        <p className="inline-block rounded-full bg-muted px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          403 · Akses Terbatas
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Akses Ditolak
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Peran akun Anda tidak memiliki izin untuk membuka halaman ini.
        </p>
      </div>
      <Button
        render={<Link href={returnHref} />}
        size="lg"
        className="mt-1 h-11 gap-2 rounded-xl px-6 text-sm font-semibold shadow-md shadow-primary/25"
      >
        <ArrowLeft className="size-4" />
        {returnLabel}
      </Button>
    </div>
  );
}

export default function AksesDitolakPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-primary/5 px-4 py-8">
      <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 size-80 rounded-full bg-primary/10 blur-3xl" />
      <Suspense
        fallback={
          <div className="h-56 w-full max-w-md animate-pulse rounded-3xl bg-muted" />
        }
      >
        <AksesDitolakContent />
      </Suspense>
    </div>
  );
}
