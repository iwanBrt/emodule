import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, FileText } from "lucide-react";
import { EvaluasiRunner } from "@/components/activities/evaluasi-runner";
import { PageHeader } from "@/components/layout/page-header";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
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
        <PageHeader
          eyebrow="Uji Penguasaan Modul"
          title="Evaluasi Akhir"
          description="Kerjakan seluruh soal dengan teliti untuk mengukur penguasaan keempat submateri. Skor dihitung di server setelah jawaban dikirim."
        />

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <EvaluasiRunner questions={questions} />

          <aside className="space-y-4 xl:sticky xl:top-24">
            <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2 text-primary">
                <CheckCircle2 className="size-4" />
                <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Cakupan Evaluasi
                </p>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                <li>• Indikator 11.4.1 — Kesetimbangan dinamis</li>
                <li>• Indikator 11.4.3 — Tetapan konsentrasi (Kc)</li>
                <li>• Indikator 11.4.4 — Tetapan tekanan (Kp)</li>
                <li>• Indikator 11.4.2 &amp; 11.4.5 — Asas Le Chatelier</li>
              </ul>
              <Button
                render={<Link href="/rangkuman" />}
                variant="outline"
                size="sm"
                className="mt-1 h-9 w-full gap-2 rounded-xl text-xs font-semibold"
              >
                <FileText className="size-3.5 text-primary" />
                Buka Rangkuman &amp; Refleksi
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

export default function EvaluasiPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat evaluasi...
        </div>
      }
    >
      <EvaluasiContent />
    </Suspense>
  );
}
