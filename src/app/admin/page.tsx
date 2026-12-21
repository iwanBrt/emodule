import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Panel Admin",
  description:
    "Panel peneliti dan guru untuk pengelolaan E-Modul Kesetimbangan Kimia.",
};

const ADMIN_CARDS = [
  {
    href: "/admin/kelas",
    title: "Kelas & Akun Siswa",
    description:
      "Kelola kelas, buat kode siswa + PIN minimal 6 karakter, dan hapus data pascapenelitian.",
    icon: Users,
  },
  {
    href: "/admin/tes",
    title: "Kontrol Tes Penelitian",
    description:
      "Buka/tutup Tryout, Pretest, Posttest, atur durasi opsional, dan pilih 20 soal valid.",
    icon: Lock,
  },
  {
    href: "/admin/analisis",
    title: "Analisis Statistik & Ekspor CSV",
    description:
      "Validitas, KR-20, kesukaran, daya pembeda, pengecoh, kelayakan, N-Gain, one-sample t-test, dan ekspor CSV.",
    icon: BarChart3,
  },
  {
    href: "/validasi",
    title: "Pratinjau Lembar Validasi",
    description:
      "Tinjau instrumen validasi ahli materi (27 butir) dan ahli media (26 butir).",
    icon: ClipboardCheck,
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
                <span>Panel Peneliti / Guru</span>
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Dashboard Admin E-Modul
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Masuk sebagai{" "}
                <strong className="text-foreground">{user.code}</strong>. Kelola
                kelas, tes penelitian, serta analisis statistik dan ekspor CSV
                dari sini.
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
          {ADMIN_CARDS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group block">
                <Card className="h-full border border-border/80 transition-colors group-hover:border-primary/50 group-hover:bg-secondary/20">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                        <Icon className="size-5" />
                      </span>
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                    <CardTitle className="pt-2 text-base font-semibold group-hover:text-primary">
                      {item.title}
                    </CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {item.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </section>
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
