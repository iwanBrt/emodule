import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnalisisDashboard } from "@/components/admin/analisis-dashboard";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { getAdminAnalyticsData } from "@/lib/admin/actions";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Analisis Statistik & Ekspor CSV",
};

async function AdminAnalisisContent() {
  const user = await requireSessionUser(["admin"]);
  const analytics = await getAdminAnalyticsData();

  return (
    <AppShell user={user} activeSection="admin">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Analisis Statistik &amp; Ekspor CSV
            </h1>
            <p className="text-sm text-muted-foreground">
              Seluruh rumus dihitung di server melalui pustaka murni{" "}
              <code className="font-mono text-xs">src/lib/stats</code>.
            </p>
          </div>
          <Button render={<Link href="/admin" />} variant="outline" size="sm">
            <ArrowLeft className="size-4" />
            <span>Kembali ke Panel Admin</span>
          </Button>
        </div>

        <AnalisisDashboard data={analytics} />
      </div>
    </AppShell>
  );
}

export default function AdminAnalisisPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Menghitung analisis statistik...
        </div>
      }
    >
      <AdminAnalisisContent />
    </Suspense>
  );
}
