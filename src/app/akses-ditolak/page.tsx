import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDefaultHomeForRole } from "@/lib/auth/constants";
import { getCurrentSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Akses Ditolak",
};

async function AksesDitolakContent() {
  const user = await getCurrentSessionUser();
  const returnHref = user ? getDefaultHomeForRole(user.role) : "/masuk";
  const returnLabel = user ? "Kembali ke Beranda Saya" : "Ke Halaman Masuk";

  return (
    <Card className="w-full max-w-md border border-border/80 text-center shadow-sm">
      <CardHeader className="items-center space-y-2 pb-2">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" />
        </span>
        <CardTitle className="text-xl font-semibold">Akses Ditolak</CardTitle>
        <CardDescription className="text-sm leading-relaxed">
          Peran akun Anda tidak memiliki izin untuk membuka halaman ini.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <Button
          render={<Link href={returnHref} />}
          size="lg"
          className="h-11 w-full text-base"
        >
          {returnLabel}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function AksesDitolakPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <Suspense
        fallback={
          <div className="h-56 w-full max-w-md animate-pulse rounded-xl border border-border bg-card" />
        }
      >
        <AksesDitolakContent />
      </Suspense>
    </div>
  );
}
