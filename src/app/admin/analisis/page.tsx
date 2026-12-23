import { Suspense } from "react";
import type { Metadata } from "next";
import { AnalisisDashboard } from "@/components/admin/analisis-dashboard";
import { AdminPageHeader } from "@/components/admin/page-header";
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
    <AppShell user={user} activeSection="admin-analisis">
      <div className="space-y-6">
        <AdminPageHeader
          title="Analisis Statistik & Ekspor CSV"
          description={<>Seluruh rumus dihitung di server melalui pustaka murni{" "}
              <code className="font-mono text-xs">src/lib/stats</code>.</>}
        />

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
