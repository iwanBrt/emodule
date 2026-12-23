import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardList,
  PenLine,
} from "lucide-react";
import KonsepDasarMdx from "@/content/materi/konsep-dasar.mdx";
import KcMdx from "@/content/materi/kc.mdx";
import KpMdx from "@/content/materi/kp.mdx";
import PergeseranMdx from "@/content/materi/pergeseran.mdx";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { OfflineMaterialCache } from "@/components/materi/offline-material-cache";
import { ProgressToggle } from "@/components/progress/progress-toggle";
import { TanyaChemWidget } from "@/components/tutor/tanya-chem-widget";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";
import {
  getSubmateriBySlug,
  SUBMATERI_LIST,
  type SubmateriMeta,
} from "@/lib/content/curriculum";
import { getUserProgressSlugs } from "@/lib/progress/actions";

const MDX_BY_SLUG: Record<SubmateriMeta["slug"], React.ComponentType> = {
  "konsep-dasar": KonsepDasarMdx,
  kc: KcMdx,
  kp: KpMdx,
  pergeseran: PergeseranMdx,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = getSubmateriBySlug(slug);
  return {
    title: meta ? meta.title : "Materi",
  };
}

async function MateriContent({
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
  const completedSlugs = await getUserProgressSlugs();
  const completedSet = new Set(completedSlugs);
  const progressKey = `materi:${meta.slug}`;
  const isCompleted = completedSet.has(progressKey);

  const ContentComponent = MDX_BY_SLUG[meta.slug];
  const currentIndex = SUBMATERI_LIST.findIndex((s) => s.slug === meta.slug);
  const prevSub = currentIndex > 0 ? SUBMATERI_LIST[currentIndex - 1] : null;
  const nextSub =
    currentIndex < SUBMATERI_LIST.length - 1
      ? SUBMATERI_LIST[currentIndex + 1]
      : null;

  return (
    <AppShell user={user} activeSection="materi">
      <div className="space-y-6">
        {/* Pemilih Submateri 4 Kolom Tanpa Scrollbar */}
        <nav
          aria-label="Daftar submateri"
          className="grid grid-cols-2 gap-2.5 lg:grid-cols-4"
        >
          {SUBMATERI_LIST.map((sub) => {
            const active = sub.slug === meta.slug;
            const done = completedSet.has(`materi:${sub.slug}`);
            return (
              <Link
                key={sub.slug}
                href={`/materi/${sub.slug}`}
                className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left transition-all ${
                  active
                    ? "border-primary bg-card font-semibold text-primary shadow-md shadow-primary/10 ring-1 ring-primary/30"
                    : "border-border bg-card/70 text-muted-foreground hover:border-primary/35 hover:bg-card hover:text-foreground"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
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
                </div>
                {done && (
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Header Materi */}
        <PageHeader
          eyebrow={`Submateri ${meta.order} dari 4 · Indikator ${meta.indicator}`}
          title={meta.title}
          description={meta.summary}
          rightSlot={
            <OfflineMaterialCache slug={meta.slug} title={meta.title} />
          }
        />

        {/* Layout 2 Kolom Desktop: Artikel Kiri + Panel Pendamping Kanan */}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Kolom Artikel Utama */}
          <div className="space-y-6">
            <article
              data-materi-content
              className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:p-10"
            >
              <ContentComponent />
            </article>

            {/* Navigasi Sebelumnya / Selanjutnya */}
            <div className="grid gap-3 sm:grid-cols-2">
              {prevSub ? (
                <Link
                  href={`/materi/${prevSub.slug}`}
                  className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                    <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground">
                      Submateri Sebelumnya
                    </p>
                    <p className="truncate text-sm font-bold text-foreground">
                      {prevSub.shortTitle}
                    </p>
                  </div>
                </Link>
              ) : (
                <Link
                  href="/peta-konsep"
                  className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                    <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
                  </span>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Kembali</p>
                    <p className="text-sm font-bold text-foreground">
                      Peta Konsep
                    </p>
                  </div>
                </Link>
              )}

              {nextSub ? (
                <Link
                  href={`/materi/${nextSub.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary p-4 text-primary-foreground shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-primary-foreground/75">
                      Submateri Selanjutnya
                    </p>
                    <p className="truncate text-sm font-bold">
                      {nextSub.shortTitle}
                    </p>
                  </div>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ) : (
                <Link
                  href="/rangkuman"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary p-4 text-primary-foreground shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5"
                >
                  <div>
                    <p className="text-[11px] text-primary-foreground/75">
                      Tahap Berikutnya
                    </p>
                    <p className="text-sm font-bold">Rangkuman Materi</p>
                  </div>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Panel Pendamping Kanan (Sticky di Desktop) */}
          <aside className="space-y-4 xl:sticky xl:top-24">
            <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Status &amp; Kegiatan Terkait
              </p>
              <div className="flex flex-col gap-2.5">
                <ProgressToggle
                  itemSlug={progressKey}
                  initialCompleted={isCompleted}
                  revalidateTarget={`/materi/${meta.slug}`}
                />
                {meta.lkpdNo && (
                  <Button
                    render={<Link href={`/lkpd/${meta.lkpdNo}`} />}
                    variant="outline"
                    size="lg"
                    className="h-10 w-full justify-start gap-2.5 rounded-xl px-4 text-sm font-semibold"
                  >
                    <ClipboardList className="size-4 text-primary" />
                    Kerjakan LKPD {meta.lkpdNo}
                  </Button>
                )}
                <Button
                  render={<Link href={`/latihan/${meta.slug}`} />}
                  variant="outline"
                  size="lg"
                  className="h-10 w-full justify-start gap-2.5 rounded-xl px-4 text-sm font-semibold"
                >
                  <PenLine className="size-4 text-primary" />
                  Latihan {meta.shortTitle}
                </Button>
              </div>
            </div>

            <TanyaChemWidget
              pageContext={`Materi ${meta.order}: ${meta.title} (Indikator ${meta.indicator})`}
            />

            <div className="space-y-2.5 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Peta Progres Submateri
              </p>
              <ul className="space-y-2 text-xs">
                {SUBMATERI_LIST.map((s) => {
                  const done = completedSet.has(`materi:${s.slug}`);
                  const current = s.slug === meta.slug;
                  return (
                    <li key={s.slug}>
                      <Link
                        href={`/materi/${s.slug}`}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 transition-colors ${
                          current
                            ? "bg-accent font-semibold text-primary"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                        ) : (
                          <Circle className="size-4 shrink-0" />
                        )}
                        <span className="truncate">
                          {s.order}. {s.shortTitle}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

export default function MateriSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat materi...
        </div>
      }
    >
      <MateriContent params={params} />
    </Suspense>
  );
}
