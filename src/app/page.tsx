import { Suspense } from "react";
import Link from "next/link";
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
      <div className="space-y-12">
        {/* Sampul & Pengantar */}
        <section className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Kimia Kelas XI SMA · Kurikulum Merdeka · Fase F
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              E-Modul Kesetimbangan Kimia
            </h1>
          </div>

          <p className="max-w-2xl text-base leading-7 text-muted-foreground">
            Bahan ajar digital untuk mempelajari kesetimbangan dinamis,
            penentuan tetapan kesetimbangan konsentrasi (K<sub>c</sub>) dan
            tekanan (K<sub>p</sub>), serta pergeseran kesetimbangan (asas Le
            Chatelier) dan penerapannya dalam industri, disertai fitur
            pendamping belajar <strong className="text-foreground">Tanya CHEM</strong>.
          </p>

          <dl className="grid gap-4 border-y border-border py-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted-foreground">Pengembang</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                Elisabet Magdalena Manurung
              </dd>
              <dd className="text-xs text-muted-foreground">
                Pendidikan Kimia, Unimed
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Sekolah &amp; Model</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                SMA Negeri 2 Percut Sei Tuan
              </dd>
              <dd className="text-xs text-muted-foreground">
                Problem Based Learning · 6 JP
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">
                Progres ({completedCount}/{PROGRESS_SLUGS.length})
              </dt>
              <dd className="mt-1.5 flex items-center gap-3">
                <Progress value={progressPercent} className="h-1.5 flex-1" />
                <span className="font-mono text-xs font-medium text-foreground">
                  {progressPercent}%
                </span>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-2.5">
            <Button
              render={<Link href="/materi/konsep-dasar" />}
              size="lg"
              className="h-10 px-4 text-sm font-medium"
            >
              Mulai Belajar Materi
            </Button>
            <Button
              render={<Link href="/petunjuk" />}
              variant="outline"
              size="lg"
              className="h-10 px-4 text-sm font-medium"
            >
              Petunjuk Penggunaan
            </Button>
            {user.role === "admin" && (
              <Button
                render={<Link href="/admin" />}
                variant="secondary"
                size="lg"
                className="h-10 px-4 text-sm font-medium"
              >
                Panel Admin
              </Button>
            )}
            {(user.role === "validator" || user.role === "admin") && (
              <Button
                render={<Link href="/validasi" />}
                variant="secondary"
                size="lg"
                className="h-10 px-4 text-sm font-medium"
              >
                Lembar Validasi
              </Button>
            )}
          </div>
        </section>

        {/* Daftar 4 Submateri */}
        <section className="space-y-3" aria-labelledby="submateri-heading">
          <h2
            id="submateri-heading"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Submateri Pembelajaran
          </h2>
          <div className="divide-y divide-border border-y border-border">
            {SUBMATERI_LIST.map((sub) => {
              const done = completedSet.has(`materi:${sub.slug}`);
              return (
                <Link
                  key={sub.slug}
                  href={`/materi/${sub.slug}`}
                  className="group flex flex-col justify-between gap-2 py-4 transition-colors sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <div className="flex items-baseline gap-3.5">
                    <span className="font-mono text-xs text-muted-foreground">
                      0{sub.order}
                    </span>
                    <div>
                      <p className="text-base font-medium text-foreground group-hover:text-primary group-hover:underline">
                        {sub.title}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {sub.summary}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 pl-7 text-xs sm:pl-0 sm:text-right">
                    {done ? (
                      <span className="font-medium text-primary">Selesai</span>
                    ) : (
                      <span className="text-muted-foreground">
                        Indikator {sub.indicator}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Daftar Isi & Alur E-Modul */}
        <section className="space-y-3" aria-labelledby="menu-modul-heading">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="menu-modul-heading"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Daftar Isi &amp; Alur Kegiatan
            </h2>
            <span className="text-xs text-muted-foreground">
              12 tahapan berurutan
            </span>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {MODULE_FLOW.map((item) => (
              <Link
                key={item.step}
                href={item.href}
                className="group flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <div className="flex items-baseline gap-3.5">
                  <span className="font-mono text-xs text-muted-foreground">
                    {item.step}
                  </span>
                  <span className="text-sm font-medium text-foreground group-hover:text-primary group-hover:underline sm:text-base">
                    {item.title}
                  </span>
                </div>
                <p className="pl-7 text-sm text-muted-foreground sm:pl-0 sm:text-right">
                  {item.description}
                </p>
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
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat beranda...
        </div>
      }
    >
      <BerandaContent />
    </Suspense>
  );
}
