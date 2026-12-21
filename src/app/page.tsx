import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileSpreadsheet,
  FlaskConical,
  Layers,
  ListChecks,
  MessageSquareQuote,
  Network,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireSessionUser } from "@/lib/auth/session";
import { PROGRESS_SLUGS, SUBMATERI_LIST } from "@/lib/content/curriculum";
import { getUserProgressSlugs } from "@/lib/progress/actions";

const MENU_MODULES = [
  {
    href: "/tes/pretest",
    title: "1. Pretest",
    description: "Tes awal sebelum mempelajari e-modul (dibuka oleh guru/admin).",
    icon: ClipboardCheck,
  },
  {
    href: "/petunjuk",
    title: "2. Petunjuk Penggunaan",
    description: "Fungsi setiap menu dan alur belajar e-modul.",
    icon: Compass,
  },
  {
    href: "/tujuan",
    title: "3. Capaian & Tujuan Pembelajaran",
    description: "CP Fase F, TP 11.4, dan indikator 11.4.1–11.4.5.",
    icon: Target,
  },
  {
    href: "/peta-konsep",
    title: "4. Peta Konsep",
    description: "Diagram hubungan antarkonsep kesetimbangan kimia.",
    icon: Network,
  },
  {
    href: "/materi/konsep-dasar",
    title: "5. Materi Pembelajaran (4 Submateri)",
    description: "Konsep dasar, Kc, Kp, dan pergeseran kesetimbangan + Tanya CHEM.",
    icon: BookOpen,
  },
  {
    href: "/lkpd/2",
    title: "6. LKPD (1–3)",
    description: "Lembar kerja pemecahan masalah kelompok tersimpan otomatis.",
    icon: FileSpreadsheet,
  },
  {
    href: "/latihan/konsep-dasar",
    title: "7. Latihan per Submateri",
    description: "Soal uraian singkat/hitungan dengan pembahasan + Tanya CHEM.",
    icon: ListChecks,
  },
  {
    href: "/kuis",
    title: "8. Kuis Interaktif",
    description: "Pilihan ganda & benar/salah dengan umpan balik, skor, dan efek suara.",
    icon: FlaskConical,
  },
  {
    href: "/evaluasi",
    title: "9. Evaluasi Akhir",
    description: "Uji pemahaman akhir dengan skor otomatis setelah dikirim.",
    icon: ClipboardList,
  },
  {
    href: "/rangkuman",
    title: "10. Rangkuman & Refleksi",
    description: "7 poin penting materi dan 4 pertanyaan refleksi belajar.",
    icon: Layers,
  },
  {
    href: "/tes/posttest",
    title: "11. Posttest",
    description: "Tes akhir penelitian setelah menyelesaikan seluruh kegiatan.",
    icon: ClipboardCheck,
  },
  {
    href: "/angket",
    title: "12. Angket Respons Siswa",
    description: "Berikan tanggapan terhadap tampilan, materi, dan Tanya CHEM.",
    icon: MessageSquareQuote,
  },
] as const;

async function BerandaContent() {
  const user = await requireSessionUser();
  const completedSlugs = await getUserProgressSlugs();
  const completedSet = new Set(completedSlugs);
  const completedCount = PROGRESS_SLUGS.filter((slug) =>
    completedSet.has(slug)
  ).length;
  const progressPercent = Math.round(
    (completedCount / PROGRESS_SLUGS.length) * 100
  );

  return (
    <AppShell user={user} activeSection="beranda">
      <div className="space-y-6">
        {/* Sampul E-Modul */}
        <section className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-secondary/40 p-5 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              <FlaskConical className="size-3.5" />
              <span>Kimia Kelas XI SMA • Fase F</span>
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              TA 2026/2027 • SMA Negeri 2 Percut Sei Tuan
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              E-Modul Kesetimbangan Kimia
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
              Bahan ajar digital interaktif terintegrasi{" "}
              <strong className="text-foreground">Tanya CHEM</strong> untuk
              membantu peserta didik memahami konsep kesetimbangan dinamis,
              menentukan nilai tetapan kesetimbangan (K<sub>c</sub> dan K
              <sub>p</sub>), serta menganalisis pergeseran kesetimbangan dan
              penerapannya dalam industri.
            </p>
          </div>

          {/* Progres belajar */}
          <div className="mt-5 rounded-xl border border-border/80 bg-card/95 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">
                Progres Belajar Anda ({completedCount}/{PROGRESS_SLUGS.length}{" "}
                bagian)
              </p>
              <span className="text-sm font-bold text-primary">
                {progressPercent}%
              </span>
            </div>
            <Progress value={progressPercent} className="mt-2 h-2.5" />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                render={<Link href="/materi/konsep-dasar" />}
                size="sm"
                className="h-9 gap-1.5 px-3.5"
              >
                <span>Mulai Belajar Materi</span>
                <ArrowRight className="size-4" />
              </Button>
              <Button
                render={<Link href="/petunjuk" />}
                variant="outline"
                size="sm"
                className="h-9 px-3.5"
              >
                Baca Petunjuk
              </Button>
              {user.role === "admin" && (
                <Button
                  render={<Link href="/admin" />}
                  variant="secondary"
                  size="sm"
                  className="h-9 px-3.5"
                >
                  Panel Admin
                </Button>
              )}
              {(user.role === "validator" || user.role === "admin") && (
                <Button
                  render={<Link href="/validasi" />}
                  variant="secondary"
                  size="sm"
                  className="h-9 px-3.5"
                >
                  Lembar Validasi
                </Button>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-3 rounded-xl border border-border/70 bg-card/80 p-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Pengembang
              </p>
              <p className="font-semibold text-foreground">
                Elisabet Magdalena Manurung
              </p>
              <p className="text-xs text-muted-foreground">
                Pendidikan Kimia, Unimed
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Model Pembelajaran
              </p>
              <p className="font-semibold text-foreground">
                Problem Based Learning (PBL)
              </p>
              <p className="text-xs text-muted-foreground">
                6 JP (3 × 90 menit)
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Akun Aktif
              </p>
              <p className="font-semibold text-foreground">
                {user.code}
                {user.className ? ` (${user.className})` : ""}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-primary">
                <CheckCircle2 className="size-3.5" />
                <span>Sesi terproteksi RLS</span>
              </p>
            </div>
          </div>
        </section>

        {/* Akses cepat 4 Submateri */}
        <section className="space-y-3" aria-labelledby="submateri-heading">
          <h2
            id="submateri-heading"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            4 Submateri Kesetimbangan Kimia
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {SUBMATERI_LIST.map((sub) => {
              const done = completedSet.has(`materi:${sub.slug}`);
              return (
                <Link
                  key={sub.slug}
                  href={`/materi/${sub.slug}`}
                  className="group block"
                >
                  <Card className="h-full border border-border/80 transition-colors group-hover:border-primary/50 group-hover:bg-secondary/20">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                          Submateri {sub.order} • Indikator {sub.indicator}
                        </span>
                        {done && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                            <CheckCircle2 className="size-3.5" />
                            <span>Selesai</span>
                          </span>
                        )}
                      </div>
                      <CardTitle className="pt-1.5 text-base font-semibold group-hover:text-primary">
                        {sub.title}
                      </CardTitle>
                      <CardDescription className="text-sm leading-relaxed">
                        {sub.summary}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Peta Menu Alur Belajar */}
        <section className="space-y-3" aria-labelledby="menu-modul-heading">
          <div>
            <h2
              id="menu-modul-heading"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Alur &amp; Menu E-Modul
            </h2>
            <p className="text-sm text-muted-foreground">
              Ikuti urutan menu berikut agar pembelajaran dan pengumpulan data
              berjalan runtut.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MENU_MODULES.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.title} href={item.href} className="group block">
                  <Card className="h-full border border-border/80 transition-colors group-hover:border-primary/50 group-hover:bg-secondary/20">
                    <CardHeader className="pb-3">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                        <Icon className="size-4" />
                      </span>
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
          </div>
        </section>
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
