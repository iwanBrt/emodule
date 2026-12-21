import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  BarChart3,
  ClipboardCheck,
  Database,
  Download,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Panel Admin",
  description: "Panel peneliti dan guru untuk pengelolaan E-Modul Kesetimbangan Kimia.",
};

const ADMIN_MODULES = [
  {
    title: "Kelas & Akun Siswa",
    description:
      "Pembuatan kelas, kode siswa, PIN, dan penghapusan data pascapenelitian.",
    phase: "Fase 5",
    icon: Users,
  },
  {
    title: "Kontrol Tes Penelitian",
    description:
      "Buka/tutup tryout, pretest, posttest, serta pemilihan 20 butir soal valid.",
    phase: "Fase 5",
    icon: Lock,
  },
  {
    title: "Rekap Validasi & Angket",
    description:
      "Pantau penilaian 3 ahli materi, 3 ahli media, dan respons siswa.",
    phase: "Fase 5–6",
    icon: ClipboardCheck,
  },
  {
    title: "Analisis Statistik & Ekspor CSV",
    description:
      "Validitas, KR-20, kesukaran, daya pembeda, pengecoh, N-Gain, dan one-sample t-test.",
    phase: "Fase 6",
    icon: BarChart3,
  },
] as const;

async function AdminContent() {
  const user = await requireSessionUser(["admin"]);

  return (
    <AppShell user={user} activeSection="admin">
      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <ShieldCheck className="size-3.5" />
                <span>Akses Khusus Peneliti / Guru</span>
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Panel Admin E-Modul
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Anda masuk sebagai{" "}
                <strong className="text-foreground">{user.code}</strong>. Route
                ini dilindungi oleh proxy server dan kebijakan RLS sehingga
                siswa maupun validator tidak dapat mengaksesnya.
              </p>
            </div>

            <Button
              render={<Link href="/" />}
              variant="outline"
              size="sm"
              className="h-9 px-3.5"
            >
              Pratinjau Halaman Siswa
            </Button>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          {ADMIN_MODULES.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="border border-border/80">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                      <Icon className="size-4" />
                    </span>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                      {item.phase}
                    </span>
                  </div>
                  <CardTitle className="pt-2 text-base font-semibold">
                    {item.title}
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {item.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </section>

        <Card className="border border-border/80 bg-muted/30">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-primary" />
              <span>
                Kunci jawaban dan penilaian hanya diproses di server (tidak
                pernah dikirim ke bundle klien).
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Download className="size-3.5" />
              Ekspor CSV tersedia di Fase 6
            </span>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat panel admin...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
