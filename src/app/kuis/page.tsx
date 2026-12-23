import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpen, Volume2 } from "lucide-react";
import { QuizRunner } from "@/components/activities/quiz-runner";
import { PageHeader } from "@/components/layout/page-header";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { getPublicQuestionsByBank } from "@/lib/activities/actions";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Kuis Interaktif",
};

async function KuisContent() {
  const user = await requireSessionUser();
  const questions = await getPublicQuestionsByBank("kuis");

  return (
    <AppShell user={user} activeSection="kuis">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Umpan Balik Langsung"
          title="Kuis Interaktif"
          description="Latihan cepat dengan umpan balik langsung, penjelasan konsep, skor akhir, dan efek suara yang dapat dimatikan."
        />

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <QuizRunner questions={questions} />

          <aside className="space-y-4 xl:sticky xl:top-24">
            <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2 text-primary">
                <Volume2 className="size-4" />
                <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Cara Bermain Kuis
                </p>
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                <li>
                  • Pilih satu opsi jawaban lalu tekan{" "}
                  <strong className="text-foreground">Periksa Jawaban</strong>.
                </li>
                <li>
                  • Penjelasan konsep langsung muncul setiap kali jawaban
                  diperiksa.
                </li>
                <li>
                  • Kuis dapat diulangi kapan saja untuk melatih pemahaman
                  sebelum Evaluasi Akhir.
                </li>
              </ul>
              <div className="flex flex-col gap-2 pt-1">
                <Button
                  render={<Link href="/evaluasi" />}
                  variant="outline"
                  size="sm"
                  className="h-9 w-full justify-start gap-2 rounded-xl text-xs font-semibold"
                >
                  <Award className="size-3.5 text-primary" />
                  Lanjut ke Evaluasi Akhir
                </Button>
                <Button
                  render={<Link href="/rangkuman" />}
                  variant="outline"
                  size="sm"
                  className="h-9 w-full justify-start gap-2 rounded-xl text-xs font-semibold"
                >
                  <BookOpen className="size-3.5 text-primary" />
                  Baca Rangkuman Materi
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

export default function KuisPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat kuis...
        </div>
      }
    >
      <KuisContent />
    </Suspense>
  );
}
