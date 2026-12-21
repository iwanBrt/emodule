import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FileSpreadsheet,
  ListChecks,
} from "lucide-react";
import KonsepDasarMdx from "@/content/materi/konsep-dasar.mdx";
import KcMdx from "@/content/materi/kc.mdx";
import KpMdx from "@/content/materi/kp.mdx";
import PergeseranMdx from "@/content/materi/pergeseran.mdx";
import { AppShell } from "@/components/layout/app-shell";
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
  const progressKey = `materi:${meta.slug}`;
  const isCompleted = completedSlugs.includes(progressKey);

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
        {/* Tabs switcher 4 submateri */}
        <nav
          aria-label="Daftar submateri"
          className="flex gap-1.5 overflow-x-auto pb-1"
        >
          {SUBMATERI_LIST.map((sub) => (
            <Link
              key={sub.slug}
              href={`/materi/${sub.slug}`}
              className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                sub.slug === meta.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground/80 hover:border-primary/40"
              }`}
            >
              {sub.order}. {sub.shortTitle}
            </Link>
          ))}
        </nav>

        {/* Header materi */}
        <header className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <BookOpen className="size-3.5" />
              <span>
                Submateri {meta.order} dari 4 • Indikator {meta.indicator}
              </span>
            </span>
            <OfflineMaterialCache slug={meta.slug} title={meta.title} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {meta.title}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {meta.summary}
          </p>
        </header>

        {/* Konten MDX + KaTeX */}
        <article
          data-materi-content
          className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7"
        >
          <ContentComponent />
        </article>

        {/* Tanya CHEM (sesuai spec bagian 5: muncul di materi, LKPD, latihan) */}
        <TanyaChemWidget
          pageContext={`Materi ${meta.order}: ${meta.title} (Indikator ${meta.indicator})`}
        />

        {/* Aktivitas terkait & tombol progres */}
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <ProgressToggle
            itemSlug={progressKey}
            initialCompleted={isCompleted}
            revalidateTarget={`/materi/${meta.slug}`}
          />
          <div className="flex flex-wrap gap-2">
            {meta.lkpdNo && (
              <Button
                render={<Link href={`/lkpd/${meta.lkpdNo}`} />}
                variant="outline"
                size="sm"
                className="h-10 gap-1.5 px-3"
              >
                <FileSpreadsheet className="size-4" />
                <span>Buka LKPD {meta.lkpdNo}</span>
              </Button>
            )}
            <Button
              render={<Link href={`/latihan/${meta.slug}`} />}
              variant="outline"
              size="sm"
              className="h-10 gap-1.5 px-3"
            >
              <ListChecks className="size-4" />
              <span>Latihan Submateri</span>
            </Button>
          </div>
        </div>

        {/* Navigasi Sebelumnya / Selanjutnya */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {prevSub ? (
            <Button
              render={<Link href={`/materi/${prevSub.slug}`} />}
              variant="outline"
              size="lg"
              className="h-11 gap-2"
            >
              <ArrowLeft className="size-4" />
              <span>{prevSub.shortTitle}</span>
            </Button>
          ) : (
            <Button
              render={<Link href="/peta-konsep" />}
              variant="outline"
              size="lg"
              className="h-11 gap-2"
            >
              <ArrowLeft className="size-4" />
              <span>Peta Konsep</span>
            </Button>
          )}

          {nextSub ? (
            <Button
              render={<Link href={`/materi/${nextSub.slug}`} />}
              size="lg"
              className="h-11 gap-2"
            >
              <span>Lanjut: {nextSub.shortTitle}</span>
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              render={<Link href="/rangkuman" />}
              size="lg"
              className="h-11 gap-2"
            >
              <span>Lanjut ke Rangkuman</span>
              <ArrowRight className="size-4" />
            </Button>
          )}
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
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat materi pembelajaran...
        </div>
      }
    >
      <MateriContent params={params} />
    </Suspense>
  );
}
