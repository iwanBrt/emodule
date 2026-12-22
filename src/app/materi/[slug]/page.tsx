import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
      <div className="max-w-3xl space-y-8">
        {/* Submateri switcher */}
        <nav
          aria-label="Daftar submateri"
          className="flex gap-5 overflow-x-auto border-b border-border"
        >
          {SUBMATERI_LIST.map((sub) => {
            const active = sub.slug === meta.slug;
            return (
              <Link
                key={sub.slug}
                href={`/materi/${sub.slug}`}
                className={`-mb-px shrink-0 border-b-2 py-2.5 text-xs transition-colors sm:text-sm ${
                  active
                    ? "border-foreground font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {sub.order}. {sub.shortTitle}
              </Link>
            );
          })}
        </nav>

        {/* Header materi */}
        <header className="space-y-2 border-b border-border pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Submateri {meta.order} dari 4 · Indikator {meta.indicator}
            </span>
            <OfflineMaterialCache slug={meta.slug} title={meta.title} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {meta.title}
          </h1>
          <p className="text-base leading-7 text-muted-foreground">
            {meta.summary}
          </p>
        </header>

        {/* Konten MDX + KaTeX */}
        <article data-materi-content>
          <ContentComponent />
        </article>

        {/* Tanya CHEM */}
        <TanyaChemWidget
          pageContext={`Materi ${meta.order}: ${meta.title} (Indikator ${meta.indicator})`}
        />

        {/* Progres & Tautan LKPD / Latihan */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                className="h-9 px-3 text-xs sm:text-sm"
              >
                Buka LKPD {meta.lkpdNo}
              </Button>
            )}
            <Button
              render={<Link href={`/latihan/${meta.slug}`} />}
              variant="outline"
              size="sm"
              className="h-9 px-3 text-xs sm:text-sm"
            >
              Latihan Submateri
            </Button>
          </div>
        </div>

        {/* Navigasi Sebelumnya / Selanjutnya */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-sm">
          {prevSub ? (
            <Link
              href={`/materi/${prevSub.slug}`}
              className="text-muted-foreground hover:text-foreground"
            >
              ← {prevSub.shortTitle}
            </Link>
          ) : (
            <Link
              href="/peta-konsep"
              className="text-muted-foreground hover:text-foreground"
            >
              ← Peta Konsep
            </Link>
          )}

          {nextSub ? (
            <Link
              href={`/materi/${nextSub.slug}`}
              className="font-medium text-foreground hover:text-primary hover:underline"
            >
              {nextSub.shortTitle} →
            </Link>
          ) : (
            <Link
              href="/rangkuman"
              className="font-medium text-foreground hover:text-primary hover:underline"
            >
              Rangkuman →
            </Link>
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
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat materi...
        </div>
      }
    >
      <MateriContent params={params} />
    </Suspense>
  );
}
