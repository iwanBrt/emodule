import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BookOpen,
  ClipboardList,
  FlaskConical,
  Lightbulb,
  PenLine,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { AppShell } from "@/components/layout/app-shell";
import { TanyaChemWidget } from "@/components/tutor/tanya-chem-widget";
import { Button } from "@/components/ui/button";
import { getPublicQuestionsByBank } from "@/lib/activities/actions";
import { requireSessionUser } from "@/lib/auth/session";
import { getSubmateriBySlug, SUBMATERI_LIST } from "@/lib/content/curriculum";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = getSubmateriBySlug(slug);
  return {
    title: meta ? `Latihan: ${meta.shortTitle}` : "Latihan",
  };
}

async function LatihanContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = getSubmateriBySlug(slug);
  if (!meta) {
    notFound();
  }

  const user = await requireSessionUser();
  const indicatorPrefix = meta.indicator.split(" ")[0];
  const questions = await getPublicQuestionsByBank("latihan", indicatorPrefix);

  return (
    <AppShell user={user} activeSection="latihan">
      <div className="space-y-6">
        {/* Pemilih 4 Submateri (Grid Kartu Tanpa Scrollbar) */}
        <nav
          aria-label="Pilih latihan submateri"
          className="grid grid-cols-2 gap-2.5 lg:grid-cols-4"
        >
          {SUBMATERI_LIST.map((sub) => {
            const active = sub.slug === meta.slug;
            return (
              <Link
                key={sub.slug}
                href={`/latihan/${sub.slug}`}
                className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-left transition-all ${
                  active
                    ? "border-primary bg-card font-semibold text-primary shadow-md shadow-primary/10 ring-1 ring-primary/30"
                    : "border-border bg-card/70 text-muted-foreground hover:border-primary/35 hover:bg-card hover:text-foreground"
                }`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-accent text-primary"
                  }`}
                >
                  0{sub.order}
                </span>
                <span className="truncate text-xs sm:text-sm">
                  {sub.shortTitle}
                </span>
              </Link>
            );
          })}
        </nav>

        <PageHeader
          eyebrow={`Latihan Submateri · Indikator ${meta.indicator}`}
          title={meta.title}
          description="Asah keterampilan konsep dan perhitungan kesetimbangan kimia pada submateri ini."
        />

        {/* Layout 2 Kolom Desktop */}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Kolom Soal / Status Bank Soal */}
          <div className="space-y-4">
            {questions.length === 0 ? (
              <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary shadow-inner">
                    <PenLine className="size-6" />
                  </span>
                  <div className="space-y-1">
                    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-900">
                      Menunggu Bank Soal Peneliti
                    </span>
                    <h2 className="text-lg font-bold text-foreground sm:text-xl">
                      Soal Latihan {meta.shortTitle} Sedang Disiapkan
                    </h2>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Soal latihan submateri ini disusun peneliti dan diverifikasi
                  ahli materi secara terpisah dari soal pretest/posttest.
                  Setelah dimasukkan ke tabel{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                    questions
                  </code>{" "}
                  dengan{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                    bank = &apos;latihan&apos;
                  </code>
                  , daftar soal otomatis tampil di sini.
                </p>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-border/70 pt-5">
                  <Button
                    render={<Link href={`/materi/${meta.slug}`} />}
                    size="lg"
                    className="h-10 gap-2 rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20"
                  >
                    <BookOpen className="size-4" />
                    Pelajari Materi {meta.shortTitle}
                  </Button>
                  {meta.lkpdNo && (
                    <Button
                      render={<Link href={`/lkpd/${meta.lkpdNo}`} />}
                      variant="outline"
                      size="lg"
                      className="h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
                    >
                      <ClipboardList className="size-4 text-primary" />
                      Buka LKPD {meta.lkpdNo}
                    </Button>
                  )}
                  <Button
                    render={<Link href="/kuis" />}
                    variant="outline"
                    size="lg"
                    className="h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
                  >
                    <Zap className="size-4 text-primary" />
                    Coba Kuis Interaktif
                  </Button>
                </div>
              </div>
            ) : (
              <ol className="space-y-3.5">
                {questions.map((q, idx) => (
                  <li
                    key={q.id}
                    className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 text-base leading-7 text-foreground shadow-sm sm:p-6"
                  >
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-primary">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">{q.stem}</div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Panel Pendamping Kanan */}
          <aside className="space-y-4 xl:sticky xl:top-24">
            <TanyaChemWidget
              pageContext={`Latihan Submateri ${meta.order}: ${meta.title}`}
            />

            <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2 text-primary">
                <Lightbulb className="size-4" />
                <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Fokus Submateri {meta.order}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {meta.summary}
              </p>
              <div className="rounded-xl bg-accent/50 p-3 text-xs leading-relaxed text-foreground/90">
                <span className="font-semibold text-primary">Tips:</span> Gunakan
                tombol <strong>Tanya CHEM</strong> di atas bila membutuhkan
                petunjuk bertahap cara menyusun persamaan reaksi atau substitusi
                rumus.
              </div>
              <Button
                render={<Link href={`/materi/${meta.slug}`} />}
                variant="outline"
                size="sm"
                className="h-9 w-full gap-2 rounded-xl text-xs font-semibold"
              >
                <FlaskConical className="size-3.5 text-primary" />
                Tinjau Ulang Materi {meta.shortTitle}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

export default function LatihanSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat latihan...
        </div>
      }
    >
      <LatihanContent params={params} />
    </Suspense>
  );
}
