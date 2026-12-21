import { Suspense } from "react";
import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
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
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <FlaskConical className="size-3.5" />
            <span>Kuis Interaktif</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Kuis Kesetimbangan Kimia
          </h1>
          <p className="text-base text-muted-foreground">
            Uji pemahamanmu secara cepat dengan umpan balik langsung, penjelasan,
            skor, dan efek suara yang bisa dimatikan kapan saja.
          </p>
        </section>

        <QuizRunner questions={questions} />
      </div>
    </AppShell>
  );
}

export default function KuisPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat kuis interaktif...
        </div>
      }
    >
      <KuisContent />
    </Suspense>
  );
}
