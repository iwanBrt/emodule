import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AnalisisDashboard } from "@/components/admin/analisis-dashboard";
import { AppShell } from "@/components/layout/app-shell";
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
      <div className="space-y-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Analisis Statistik &amp; Ekspor CSV
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Seluruh rumus dihitung di server melalui pustaka murni{" "}
              <code className="font-mono text-xs">src/lib/stats</code>.
            </p>
          </div>
          <Link
            href="/admin"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Panel Admin
          </Link>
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
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Menghitung analisis statistik...
        </div>
      }
    >
      <AdminAnalisisContent />
    </Suspense>
  );
}
