import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenCheck, ClipboardCheck, Eye } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EXPERT_TYPE_LABELS } from "@/lib/auth/constants";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Lembar Validasi",
  description: "Ruang kerja validator ahli materi dan ahli media E-Modul Kesetimbangan Kimia.",
};

async function ValidasiContent() {
  const user = await requireSessionUser(["validator", "admin"]);
  const expertLabel = user.expertType
    ? EXPERT_TYPE_LABELS[user.expertType]
    : "Pratinjau Admin";

  const itemCount =
    user.expertType === "materi"
      ? "27 butir (skor maksimum 108)"
      : user.expertType === "media"
        ? "26 butir (skor maksimum 104)"
        : "27 butir ahli materi & 26 butir ahli media";

  return (
    <AppShell user={user} activeSection="validasi">
      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <ClipboardCheck className="size-3.5" />
                <span>Validator • {expertLabel}</span>
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Lembar Validasi E-Modul
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Selamat datang,{" "}
                <strong className="text-foreground">{user.code}</strong>. Anda
                dapat mencoba seluruh halaman e-modul terlebih dahulu sebelum
                mengisi instrumen validasi ({itemCount}).
              </p>
            </div>

            <Button
              render={<Link href="/" />}
              size="sm"
              className="h-9 gap-1.5 px-3.5"
            >
              <Eye className="size-4" />
              <span>Coba Halaman E-Modul</span>
            </Button>
          </div>
        </section>

        <Card className="border border-border/80">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpenCheck className="size-5 text-primary" />
              <CardTitle className="text-base font-semibold">
                Instrumen Validasi (Diaktifkan di Fase 5)
              </CardTitle>
            </div>
            <CardDescription className="text-sm leading-relaxed">
              Skala 4 (Sangat Baik) sampai 1 (Tidak Baik), kolom komentar,
              identitas validator (nama, NIP, tanggal), dan kesimpulan kelayakan
              (layak tanpa revisi / dengan revisi / belum layak).
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Skema database untuk tabel{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
              validations
            </code>{" "}
            dan{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
              validation_summaries
            </code>{" "}
            beserta proteksi RLS sudah siap digunakan.
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

export default function ValidasiPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat halaman validasi...
        </div>
      }
    >
      <ValidasiContent />
    </Suspense>
  );
}
