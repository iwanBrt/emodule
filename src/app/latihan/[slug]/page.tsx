import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { TanyaChemWidget } from "@/components/tutor/tanya-chem-widget";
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
      <div className="max-w-3xl space-y-8">
        <nav
          aria-label="Pilih latihan submateri"
          className="flex gap-5 overflow-x-auto border-b border-border"
        >
          {SUBMATERI_LIST.map((sub) => {
            const active = sub.slug === meta.slug;
            return (
              <Link
                key={sub.slug}
                href={`/latihan/${sub.slug}`}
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

        <header className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Latihan Submateri · Indikator {meta.indicator}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {meta.title}
          </h1>
        </header>

        <TanyaChemWidget
          pageContext={`Latihan Submateri ${meta.order}: ${meta.title}`}
        />

        {questions.length === 0 ? (
          <p className="border-l-2 border-amber-500 pl-3.5 text-sm leading-relaxed text-muted-foreground">
            <strong className="text-foreground">
              TODO-KONTEN: Soal latihan {meta.shortTitle} belum tersedia.
            </strong>{" "}
            Soal latihan disusun peneliti dan diverifikasi ahli materi (terpisah
            dari soal pretest/posttest). Setelah dimasukkan ke tabel{" "}
            <code className="font-mono text-xs">questions</code> dengan{" "}
            <code className="font-mono text-xs">bank = &apos;latihan&apos;</code>,
            soal otomatis tampil di halaman ini.
          </p>
        ) : (
          <ol className="divide-y divide-border border-y border-border">
            {questions.map((q, idx) => (
              <li key={q.id} className="py-5 text-base leading-7 text-foreground">
                <span className="mr-3 font-mono text-xs text-muted-foreground">
                  {idx + 1}.
                </span>
                {q.stem}
              </li>
            ))}
          </ol>
        )}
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
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat latihan...
        </div>
      }
    >
      <LatihanContent params={params} />
    </Suspense>
  );
}
