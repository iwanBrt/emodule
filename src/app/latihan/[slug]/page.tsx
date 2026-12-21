import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Info, ListChecks } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { TanyaChemWidget } from "@/components/tutor/tanya-chem-widget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
        <nav
          aria-label="Pilih latihan submateri"
          className="flex gap-1.5 overflow-x-auto pb-1"
        >
          {SUBMATERI_LIST.map((sub) => (
            <Link
              key={sub.slug}
              href={`/latihan/${sub.slug}`}
              className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                sub.slug === meta.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground/80 hover:border-primary/40"
              }`}
            >
              Latihan {sub.order}: {sub.shortTitle}
            </Link>
          ))}
        </nav>

        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <ListChecks className="size-3.5" />
            <span>Latihan Submateri • Indikator {meta.indicator}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Latihan: {meta.title}
          </h1>
        </section>

        {/* Tanya CHEM muncul di halaman latihan sesuai spec bagian 5 */}
        <TanyaChemWidget
          pageContext={`Latihan Submateri ${meta.order}: ${meta.title}`}
        />

        {questions.length === 0 ? (
          <Card className="border border-amber-300/70 bg-amber-50">
            <CardContent className="flex items-start gap-3 pt-4 text-sm text-amber-950">
              <Info className="mt-0.5 size-5 shrink-0 text-amber-700" />
              <div className="space-y-1">
                <p className="font-semibold">
                  TODO-KONTEN: Soal latihan submateri {meta.shortTitle} belum
                  tersedia
                </p>
                <p className="leading-relaxed">
                  Sesuai spesifikasi (bagian 11), soal latihan disusun peneliti
                  dan diverifikasi ahli materi serta terpisah dari soal
                  pretest/posttest. Setelah diisi pada tabel{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                    questions
                  </code>{" "}
                  dengan{" "}
                  <code className="font-mono text-xs">bank = &apos;latihan&apos;</code>,
                  daftar soal akan muncul otomatis di sini.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <Card key={q.id} className="border border-border/80">
                <CardHeader>
                  <CardTitle className="text-base leading-relaxed font-medium">
                    {idx + 1}. {q.stem}
                  </CardTitle>
                </CardHeader>
              </Card>
            ))}
          </div>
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
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat latihan submateri...
        </div>
      }
    >
      <LatihanContent params={params} />
    </Suspense>
  );
}
