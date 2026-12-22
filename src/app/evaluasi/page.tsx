import { Suspense } from "react";
import type { Metadata } from "next";
import { EvaluasiRunner } from "@/components/activities/evaluasi-runner";
import { AppShell } from "@/components/layout/app-shell";
import { getPublicQuestionsByBank } from "@/lib/activities/actions";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Evaluasi Akhir",
};

async function EvaluasiContent() {
  const user = await requireSessionUser();
  const questions = await getPublicQuestionsByBank("evaluasi");

  return (
    <AppShell user={user} activeSection="evaluasi">
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Evaluasi Akhir
          </h1>
          <p className="text-base text-muted-foreground">
            Kerjakan seluruh soal dengan teliti. Skor dihitung di server setelah
            jawaban dikirim.
          </p>
        </header>

        <EvaluasiRunner questions={questions} />
      </div>
    </AppShell>
  );
}

export default function EvaluasiPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat evaluasi...
        </div>
      }
    >
      <EvaluasiContent />
    </Suspense>
  );
}
