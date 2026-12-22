import { Suspense } from "react";
import type { Metadata } from "next";
import { QuizRunner } from "@/components/activities/quiz-runner";
import { AppShell } from "@/components/layout/app-shell";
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
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Kuis Interaktif
          </h1>
          <p className="text-base text-muted-foreground">
            Latihan cepat dengan umpan balik langsung, penjelasan, skor, dan
            efek suara yang dapat dimatikan.
          </p>
        </header>

        <QuizRunner questions={questions} />
      </div>
    </AppShell>
  );
}

export default function KuisPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat kuis...
        </div>
      }
    >
      <KuisContent />
    </Suspense>
  );
}
