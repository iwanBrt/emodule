import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  School,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { requireSessionUser } from "@/lib/auth/session";
import { PROGRESS_SLUGS, SUBMATERI_LIST } from "@/lib/content/curriculum";
import { getUserProgressSlugs } from "@/lib/progress/actions";

const MODULE_FLOW = [
  {
    step: "01",
    href: "/tes/pretest",
    title: "Pretest",
    description: "Tes awal sebelum mempelajari materi (saat dibuka guru).",
  },
  {
    step: "02",
    href: "/petunjuk",
    title: "Petunjuk Penggunaan",
    description: "Fungsi setiap menu dan urutan belajar.",
  },
  {
    step: "03",
    href: "/tujuan",
    title: "Capaian & Tujuan Pembelajaran",
    description: "CP Fase F, TP 11.4, dan indikator 11.4.1–11.4.5.",
  },
  {
    step: "04",
    href: "/peta-konsep",
    title: "Peta Konsep",
    description: "Hubungan antarkonsep kesetimbangan kimia.",
  },
  {
    step: "05",
    href: "/materi/konsep-dasar",
    title: "Materi Pembelajaran",
    description: "4 submateri berurutan dilengkapi Tanya CHEM.",
  },
  {
    step: "06",
    href: "/lkpd/2",
    title: "LKPD Kelompok",
    description: "Lembar kerja pemecahan masalah tersimpan ke akun.",
  },
  {
    step: "07",
    href: "/latihan/konsep-dasar",
    title: "Latihan Submateri",
    description: "Soal latihan penguat pemahaman tiap submateri.",
  },
  {
    step: "08",
    href: "/kuis",
    title: "Kuis Interaktif",
    description: "Umpan balik langsung, skor, dan pengaturan suara.",
  },
  {
    step: "09",
    href: "/evaluasi",
    title: "Evaluasi Akhir",
    description: "Uji penguasaan materi dengan skor akhir.",
  },
  {
    step: "10",
    href: "/rangkuman",
    title: "Rangkuman & Refleksi",
    description: "7 poin inti materi dan 4 pertanyaan refleksi diri.",
  },
  {
    step: "11",
    href: "/tes/posttest",
    title: "Posttest",
    description: "Tes akhir penelitian setelah seluruh kegiatan selesai.",
  },
  {
    step: "12",
    href: "/angket",
    title: "Angket Respons Siswa",
    description: "Tanggapan terhadap tampilan, materi, dan Tanya CHEM.",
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
      <div className="space-y-8">
        {/* Hero Sampul Lebar 2 Kolom */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-teal-700 to-emerald-800 p-6 text-primary-foreground shadow-xl shadow-primary/20 sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute right-10 top-10 size-44 rounded-full border border-dashed border-white/15" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 size-80 rounded-full bg-white/10 blur-xl" />

          <div className="relative grid items-center gap-8 xl:grid-cols-12">
            <div className="space-y-5 xl:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur">
                <Atom className="size-3.5" />
                Kimia Kelas XI SMA · Kurikulum Merdeka · Fase F
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                E-Modul Kesetimbangan Kimia
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-primary-foreground/85 sm:text-base">
                Bahan ajar digital interaktif untuk mempelajari kesetimbangan
                dinamis, penentuan tetapan kesetimbangan konsentrasi (K
                <sub>c</sub>) dan tekanan (K<sub>p</sub>), serta pergeseran
                kesetimbangan (asas Le Chatelier) dan penerapannya dalam
                industri, disertai pendamping belajar{" "}
                <strong className="text-white">Tanya CHEM</strong>.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  render={<Link href="/materi/konsep-dasar" />}
                  size="lg"
                  className="h-11 gap-2 rounded-xl bg-white px-5 text-sm font-bold text-primary shadow-md hover:bg-white/90"
                >
                  <FlaskConical className="size-4" />
                  Mulai Belajar Materi
                </Button>
                <Button
                  render={<Link href="/petunjuk" />}
                  variant="outline"
                  size="lg"
                  className="h-11 gap-2 rounded-xl border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 hover:text-white"
                >
                  <BookOpen className="size-4" />
                  Petunjuk Penggunaan
                </Button>
                {user.role === "admin" && (
                  <Button
                    render={<Link href="/admin" />}
                    variant="secondary"
                    size="lg"
                    className="h-11 rounded-xl border-white/30 bg-white/15 px-5 text-sm font-semibold text-white backdrop-blur hover:bg-white/25 hover:text-white"
                  >
                    Panel Admin
                  </Button>
                )}
                {(user.role === "validator" || user.role === "admin") && (
                  <Button
                    render={<Link href="/validasi" />}
                    variant="secondary"
                    size="lg"
                    className="h-11 rounded-xl border-white/30 bg-white/15 px-5 text-sm font-semibold text-white backdrop-blur hover:bg-white/25 hover:text-white"
                  >
                    Lembar Validasi
                  </Button>
                )}
              </div>
            </div>

            {/* Kartu Bento Kanan di Dalam Hero */}
            <dl className="grid gap-3 sm:grid-cols-2 xl:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/12 p-4 backdrop-blur sm:col-span-2">
                <div className="flex items-center justify-between text-xs text-primary-foreground/80">
                  <dt className="flex items-center gap-1.5 font-semibold text-white">
                    <Sparkles className="size-3.5" />
                    {user.role === "siswa"
                      ? `Progres Belajar Anda (${completedCount}/${PROGRESS_SLUGS.length} bagian)`
                      : `Simulasi Progres Modul (${completedCount}/${PROGRESS_SLUGS.length} bagian)`}
                  </dt>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                    {progressPercent}%
                  </span>
                </div>
                <dd className="mt-3">
                  <Progress
                    value={progressPercent}
                    className="h-2.5 bg-white/20 [&>div]:bg-white"
                  />
                </dd>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <dt className="flex items-center gap-1.5 text-xs text-primary-foreground/75">
                  <GraduationCap className="size-3.5" />
                  Pengembang
                </dt>
                <dd className="mt-1 text-sm font-bold">
                  Elisabet Magdalena Manurung
                </dd>
                <dd className="text-xs text-primary-foreground/75">
                  Pendidikan Kimia, Unimed
                </dd>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <dt className="flex items-center gap-1.5 text-xs text-primary-foreground/75">
                  <School className="size-3.5" />
                  Sekolah &amp; Model
                </dt>
                <dd className="mt-1 text-sm font-bold">
                  SMAN 2 Percut Sei Tuan
                </dd>
                <dd className="text-xs text-primary-foreground/75">
                  Problem Based Learning · 6 JP
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Daftar 4 Submateri (4 Kolom di Desktop Lebar) */}
        <section className="space-y-4" aria-labelledby="submateri-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="submateri-heading"
                className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
              >
                Submateri Pembelajaran
              </h2>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Pelajari keempat submateri secara berurutan untuk membangun
                konsep yang utuh.
              </p>
            </div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
              4 Submateri Inti
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {SUBMATERI_LIST.map((sub) => {
              const done = completedSet.has(`materi:${sub.slug}`);
              return (
                <Link
                  key={sub.slug}
                  href={`/materi/${sub.slug}`}
                  className="group relative flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-accent font-mono text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        0{sub.order}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="size-3.5" />
                          Selesai
                        </span>
                      ) : (
                        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                          Indikator {sub.indicator}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-base font-bold leading-snug text-foreground group-hover:text-primary">
                        {sub.title}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {sub.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs font-semibold text-primary">
                    <span>Buka materi</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Daftar Isi & Alur E-Modul (Grid 4 Kolom) */}
        <section className="space-y-4" aria-labelledby="menu-modul-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="menu-modul-heading"
                className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
              >
                Daftar Isi &amp; Alur Kegiatan
              </h2>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Peta perjalanan belajar lengkap dari Pretest hingga Angket
                Respons.
              </p>
            </div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
              12 tahapan berurutan
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {MODULE_FLOW.map((item) => (
              <Link
                key={item.step}
                href={item.href}
                prefetch={false}
                className="group flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  {item.step}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground group-hover:text-primary">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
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
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat beranda...
        </div>
      }
    >
      <BerandaContent />
    </Suspense>
  );
}
