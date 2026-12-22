import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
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
    <div className="w-full max-w-sm space-y-4">
      <div className="space-y-1.5">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          403 · Akses Terbatas
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Akses Ditolak
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Peran akun Anda tidak memiliki izin untuk membuka halaman ini.
        </p>
      </div>
      <Button
        render={<Link href={returnHref} />}
        size="lg"
        className="h-10 px-4 text-sm font-medium"
      >
        {returnLabel}
      </Button>
    </div>
  );
}

export default function AksesDitolakPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <Suspense
        fallback={
          <div className="h-32 w-full max-w-sm animate-pulse rounded-md bg-muted" />
        }
      >
        <AksesDitolakContent />
      </Suspense>
    </div>
  );
}
