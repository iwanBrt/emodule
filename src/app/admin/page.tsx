import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
  Unlock,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ChemAnalyticsPanel } from "@/components/admin/chem-analytics-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { getAdminAnalyticsData } from "@/lib/admin/actions";
import { requireSessionUser } from "@/lib/auth/session";
import type { TestType } from "@/lib/instruments/actions";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Dashboard Admin Penelitian",
  description:
    "Pusat kendali peneliti dan guru untuk pengelolaan kelas, tes penelitian, validasi ahli, dan analisis statistik.",
};

const ADMIN_MODULES = [
  {
    code: "01",
    href: "/admin/kelas",
    icon: Users,
    title: "Kelas & Akun Siswa",
    actionLabel: "Kelola Kelas & PIN",
    description:
      "Buat kelas uji coba & penelitian, terbitkan kode siswa anonim + PIN, serta hapus data pascapenelitian.",
  },
  {
    code: "02",
    href: "/admin/tes",
    icon: ClipboardCheck,
    title: "Kontrol Tes Penelitian",
    actionLabel: "Atur Jadwal & 20 Soal",
    description:
      "Buka/tutup akses Tryout (40 soal), Pretest (O1), dan Posttest (O2), atur durasi, dan tetapkan 20 soal valid.",
  },
  {
    code: "03",
    href: "/admin/analisis",
    icon: BarChart3,
    title: "Analisis Statistik & CSV",
    actionLabel: "Buka Tabel & Ekspor CSV",
    description:
      "Hitung otomatis validitas, KR-20, kesukaran, daya pembeda, pengecoh, N-Gain, uji-t KKTP 80, dan Shapiro-Wilk.",
  },
  {
    code: "04",
    href: "/validasi",
    icon: ShieldCheck,
    title: "Instrumen Validasi Ahli",
    actionLabel: "Tinjau Butir Materi & Media",
    description:
      "Pratinjau lembar penilaian Ahli Materi (27 butir) dan Ahli Media (26 butir) sebelum dibagikan ke validator.",
  },
] as const;

const RESEARCH_WORKFLOW = [
  {
    step: "1",
    title: "Validasi Ahli",
    detail: "3 Ahli Materi & 3 Ahli Media menilai kelayakan modul di /validasi.",
  },
  {
    step: "2",
    title: "Uji Coba (Tryout 40 Soal)",
    detail: "Buka Tryout di kelas uji coba, lalu pilih 20 butir soal valid.",
  },
  {
    step: "3",
    title: "Pretest (O1)",
    detail: "Buka Pretest untuk mengukur kemampuan awal kelas penelitian.",
  },
  {
    step: "4",
    title: "Pembelajaran E-Modul + CHEM",
    detail: "Siswa mempelajari 4 submateri, LKPD PBL, latihan, kuis, & refleksi.",
  },
  {
    step: "5",
    title: "Posttest (O2), Angket & CSV",
    detail: "Buka Posttest, kumpulkan angket respons, lalu ekspor CSV analisis.",
  },
] as const;

async function AdminContent() {
  const user = await requireSessionUser(["admin"]);
  const testStatus: Record<TestType, { isOpen: boolean; count: number }> = {
    tryout: { isOpen: false, count: 0 },
    pretest: { isOpen: false, count: 0 },
    posttest: { isOpen: false, count: 0 },
  };

  let classCount = 0;
  let analytics: Awaited<ReturnType<typeof getAdminAnalyticsData>>;

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabaseClient();
    const [analyticsResult, { count: clsCount }, { data: sets }] =
      await Promise.all([
        getAdminAnalyticsData(),
        admin.from("classes").select("id", { count: "exact", head: true }),
        admin.from("test_sets").select("type, is_open, question_ids"),
      ]);
    analytics = analyticsResult;
    classCount = clsCount ?? 0;
    for (const row of sets ?? []) {
      const t = row.type as TestType;
      if (t in testStatus) {
        testStatus[t] = {
          isOpen: Boolean(row.is_open),
          count: Array.isArray(row.question_ids) ? row.question_ids.length : 0,
        };
      }
    }
  } else {
    analytics = await getAdminAnalyticsData();
  }

  const studentCount = analytics.studentRows.length;
  const completedBothCount = analytics.studentRows.filter(
    (s) => s.pretest !== null && s.posttest !== null
  ).length;

  return (
    <AppShell user={user} activeSection="admin">
      <div className="space-y-8">
        <PageHeader
          eyebrow={`Pusat Kendali Peneliti & Guru · Akun ${user.code}`}
          title="Dashboard Manajemen Penelitian"
          description="Pantau populasi kelas, status buka/tutup instrumen tes, rekap kelayakan validator ahli, hingga ketuntasan hasil belajar siswa dari satu ruang kerja."
          rightSlot={
            <Button
              render={<Link href="/" />}
              variant="outline"
              size="lg"
              className="h-10 gap-2 rounded-xl border-white/30 bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur hover:bg-white/25 hover:text-white"
            >
              <Eye className="size-4" />
              Pratinjau Tampilan Siswa
            </Button>
          }
        />

        {/* Baris 1: 4 Kartu KPI Live Khusus Admin */}
        <section
          aria-label="Ringkasan metrik penelitian"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {/* KPI 1: Populasi Kelas & Siswa */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Populasi Siswa
              </span>
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
                <Users className="size-4" />
              </span>
            </div>
            <div>
              <p className="text-3xl font-bold tracking-tight text-foreground">
                {studentCount}{" "}
                <span className="text-sm font-medium text-muted-foreground">
                  akun siswa
                </span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tersebar di <strong className="text-foreground">{classCount}</strong>{" "}
                kelas ·{" "}
                <strong className="text-foreground">{completedBothCount}</strong>{" "}
                selesai Pre &amp; Post
              </p>
            </div>
          </div>

          {/* KPI 2: Status Jadwal Tes */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Status Instrumen Tes
              </span>
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
                <ClipboardCheck className="size-4" />
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              {(["tryout", "pretest", "posttest"] as const).map((t) => {
                const st = testStatus[t];
                return (
                  <div
                    key={t}
                    className="flex items-center justify-between rounded-lg bg-muted/50 px-2.5 py-1"
                  >
                    <span className="font-semibold capitalize text-foreground">
                      {t} ({st.count})
                    </span>
                    {st.isOpen ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <Unlock className="size-3" /> TERBUKA
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Lock className="size-3" /> Tertutup
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* KPI 3: Validasi Ahli Materi & Media */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Kelayakan Validator
              </span>
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
                <ShieldCheck className="size-4" />
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-accent/50 p-2.5">
                <p className="text-[11px] text-muted-foreground">Ahli Materi</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-primary">
                  {analytics.validationMateri.result.percentage !== null
                    ? `${analytics.validationMateri.result.percentage}%`
                    : "—"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {analytics.validationMateri.validatorCount} ahli
                </p>
              </div>
              <div className="rounded-xl bg-accent/50 p-2.5">
                <p className="text-[11px] text-muted-foreground">Ahli Media</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-primary">
                  {analytics.validationMedia.result.percentage !== null
                    ? `${analytics.validationMedia.result.percentage}%`
                    : "—"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {analytics.validationMedia.validatorCount} ahli
                </p>
              </div>
            </div>
          </div>

          {/* KPI 4: Hasil Belajar & Respons Angket */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Posttest &amp; Angket
              </span>
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
                <GraduationCap className="size-4" />
              </span>
            </div>
            <div>
              <p className="text-3xl font-bold tracking-tight text-primary">
                {analytics.tTest.mean !== null ? analytics.tTest.mean : "—"}
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                  rata-rata posttest
                </span>
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" />
                Angket:{" "}
                <strong className="text-foreground">
                  {analytics.surveySummary.result.percentage !== null
                    ? `${analytics.surveySummary.result.percentage}%`
                    : "—"}
                </strong>{" "}
                ({analytics.surveySummary.respondentCount} responden)
              </p>
            </div>
          </div>
        </section>

        {/* Baris 1.5: Co-Pilot AI Peneliti & Guru (CHEM Analytics) */}
        <ChemAnalyticsPanel />

        {/* Baris 2: 4 Modul Pengelolaan Utama */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                Modul Pengelolaan Penelitian
              </h2>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Pilih menu operasional untuk mengelola akun, jadwal tes, atau
                mengunduh rekapitulasi data CSV.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {ADMIN_MODULES.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-mono text-xs font-bold text-muted-foreground">
                        {item.code}
                      </span>
                    </div>
                    <div>
                      <p className="text-base font-bold text-foreground group-hover:text-primary">
                        {item.title}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs font-semibold text-primary">
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Baris 3: Alur Operasional Peneliti (5 Tahapan R&D) */}
        <section className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-5 text-primary" />
            <h2 className="text-base font-bold text-foreground sm:text-lg">
              Alur Pelaksanaan Penelitian R&amp;D di Sistem
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {RESEARCH_WORKFLOW.map((wf) => (
              <div
                key={wf.step}
                className="space-y-1.5 rounded-2xl border border-border/80 bg-background/60 p-4"
              >
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary font-mono text-xs font-bold text-primary-foreground">
                  0{wf.step}
                </span>
                <p className="pt-1 text-sm font-bold text-foreground">
                  {wf.title}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {wf.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat dashboard admin...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
