import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Panel Admin",
  description:
    "Panel peneliti dan guru untuk pengelolaan E-Modul Kesetimbangan Kimia.",
};

const ADMIN_LINKS = [
  {
    code: "01",
    href: "/admin/kelas",
    title: "Kelas & Akun Siswa",
    description:
      "Kelola kelas, buat kode siswa + PIN minimal 6 karakter, dan hapus data pascapenelitian.",
  },
  {
    code: "02",
    href: "/admin/tes",
    title: "Kontrol Tes Penelitian",
    description:
      "Buka/tutup Tryout, Pretest, dan Posttest, atur durasi opsional, serta pilih 20 soal valid.",
  },
  {
    code: "03",
    href: "/admin/analisis",
    title: "Analisis Statistik & Ekspor CSV",
    description:
      "Validitas, KR-20, kesukaran, daya pembeda, pengecoh, kelayakan, N-Gain, one-sample t-test, dan ekspor CSV.",
  },
  {
    code: "04",
    href: "/validasi",
    title: "Pratinjau Lembar Validasi",
    description:
      "Tinjau instrumen validasi ahli materi (27 butir) dan ahli media (26 butir).",
  },
] as const;

async function AdminContent() {
  const user = await requireSessionUser(["admin"]);

  return (
    <AppShell user={user} activeSection="admin">
      <div className="space-y-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Panel Peneliti / Guru
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Panel Admin
            </h1>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              Masuk sebagai{" "}
              <strong className="text-foreground">{user.code}</strong>. Kelola
              kelas, jadwal tes penelitian, serta analisis statistik dan ekspor
              CSV.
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
        </header>

        <div className="divide-y divide-border border-y border-border">
          {ADMIN_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <div className="flex items-baseline gap-3.5">
                <span className="font-mono text-xs text-muted-foreground">
                  {item.code}
                </span>
                <span className="text-base font-medium text-foreground group-hover:text-primary group-hover:underline">
                  {item.title}
                </span>
              </div>
              <p className="pl-7 text-sm text-muted-foreground sm:max-w-md sm:pl-0 sm:text-right">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat panel admin...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
