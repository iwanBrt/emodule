import { Suspense } from "react";
import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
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
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <ClipboardList className="size-3.5" />
            <span>Evaluasi Mandiri</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Evaluasi Akhir E-Modul
          </h1>
          <p className="text-base text-muted-foreground">
            Kerjakan seluruh soal evaluasi dengan cermat. Skor dihitung di
            server dan muncul setelah jawaban dikirim.
          </p>
        </section>

        <EvaluasiRunner questions={questions} />
      </div>
    </AppShell>
  );
}

export default function EvaluasiPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat halaman evaluasi...
        </div>
      }
    >
      <EvaluasiContent />
    </Suspense>
  );
}
