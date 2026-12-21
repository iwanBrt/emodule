import { Suspense } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileSpreadsheet,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Layers,
  ListChecks,
  MessageSquareQuote,
  Network,
  Sparkles,
  Target,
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

const MENU_MODULES = [
  {
    title: "Petunjuk Penggunaan",
    description: "Fungsi setiap menu dan alur belajar e-modul.",
    phase: "Fase 2",
    icon: Compass,
  },
  {
    title: "Capaian & Tujuan Pembelajaran",
    description: "CP Fase F, TP 11.4, dan indikator 11.4.1–11.4.5.",
    phase: "Fase 2",
    icon: Target,
  },
  {
    title: "Peta Konsep",
    description: "Diagram hubungan antarkonsep kesetimbangan kimia.",
    phase: "Fase 2",
    icon: Network,
  },
  {
    title: "Materi Pembelajaran (4 Submateri)",
    description: "Konsep dasar, Kc, Kp, dan pergeseran kesetimbangan.",
    phase: "Fase 2",
    icon: BookOpen,
  },
  {
    title: "LKPD (1–3)",
    description: "Lembar kerja pemecahan masalah kelompok tersimpan otomatis.",
    phase: "Fase 3",
    icon: FileSpreadsheet,
  },
  {
    title: "Latihan, Kuis & Evaluasi",
    description: "Latihan bertahap, kuis interaktif, dan evaluasi akhir.",
    phase: "Fase 3",
    icon: ListChecks,
  },
  {
    title: "Rangkuman & Refleksi",
    description: "Poin inti materi dan 4 pertanyaan refleksi belajar.",
    phase: "Fase 2–3",
    icon: Layers,
  },
  {
    title: "Tes Penelitian & Angket Respons",
    description: "Pretest, posttest (dibuka admin), dan angket respons siswa.",
    phase: "Fase 5",
    icon: ClipboardList,
  },
] as const;

async function BerandaContent() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user} activeSection="beranda">
      <div className="space-y-6">
        {/* Sampul E-Modul */}
        <section className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-secondary/40 p-5 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              <FlaskConical className="size-3.5" />
              <span>Fase 1 • Fondasi Aktif</span>
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              Kimia Kelas XI SMA • TA 2026/2027
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              E-Modul Kesetimbangan Kimia
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
              Selamat datang di bahan ajar digital Kesetimbangan Kimia. Melalui
              e-modul ini, peserta didik diarahkan memahami konsep kesetimbangan
              dinamis, menentukan nilai tetapan kesetimbangan (K<sub>c</sub> dan
              K<sub>p</sub>), menganalisis faktor pergeseran kesetimbangan, dan
              penerapannya dalam industri.
            </p>
          </div>

          <div className="mt-5 grid gap-3 rounded-xl border border-border/80 bg-card/90 p-4 sm:grid-cols-3">
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-muted-foreground">
                Pengembang
              </p>
              <p className="text-sm font-semibold text-foreground">
                Elisabet Magdalena Manurung
              </p>
              <p className="text-xs text-muted-foreground">
                Pendidikan Kimia, Unimed
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-muted-foreground">
                Satuan Pendidikan
              </p>
              <p className="text-sm font-semibold text-foreground">
                SMA Negeri 2 Percut Sei Tuan
              </p>
              <p className="text-xs text-muted-foreground">
                Kurikulum Merdeka • Fase F
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-muted-foreground">
                Sesi Aktif Anda
              </p>
              <p className="text-sm font-semibold text-foreground">
                {user.code}
                {user.className ? ` (${user.className})` : ""}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-primary">
                <CheckCircle2 className="size-3.5" />
                <span>Terautentikasi &amp; terisolasi RLS</span>
              </p>
            </div>
          </div>

          {(user.role === "admin" || user.role === "validator") && (
            <div className="mt-4 flex flex-wrap gap-2">
              {user.role === "admin" && (
                <Button
                  render={<Link href="/admin" />}
                  size="sm"
                  className="h-9 px-3.5"
                >
                  Buka Panel Admin
                </Button>
              )}
              <Button
                render={<Link href="/validasi" />}
                variant="outline"
                size="sm"
                className="h-9 px-3.5"
              >
                Buka Lembar Validasi
              </Button>
            </div>
          )}
        </section>

        {/* Peta Menu E-Modul */}
        <section className="space-y-3" aria-labelledby="menu-modul-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="menu-modul-heading"
                className="text-lg font-semibold tracking-tight text-foreground"
              >
                Struktur Menu E-Modul
              </h2>
              <p className="text-sm text-muted-foreground">
                Seluruh komponen di bawah ini akan diaktifkan bertahap mulai
                Fase 2 sesuai spesifikasi penelitian.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {MENU_MODULES.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.title}
                  className="border border-border/80 bg-card/90"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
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
          </div>
        </section>

        {/* Catatan fitur Tanya CHEM */}
        <Card className="border border-primary/20 bg-secondary/30">
          <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sparkles className="size-4" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Pendamping Belajar: Tanya CHEM (Fase 4)
                </p>
                <p className="text-sm text-muted-foreground">
                  Akan tersedia pada halaman Materi, LKPD, dan Latihan dengan
                  mode <code className="font-mono text-xs">gemini-link</code>{" "}
                  dan <code className="font-mono text-xs">mock</code>, serta
                  otomatis disembunyikan saat tes penelitian.
                </p>
              </div>
            </div>
            <div className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-primary">
              <GraduationCap className="size-4" />
              <HelpCircle className="size-4" />
              <MessageSquareQuote className="size-4" />
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat beranda e-modul...
        </div>
      }
    >
      <BerandaContent />
    </Suspense>
  );
}
