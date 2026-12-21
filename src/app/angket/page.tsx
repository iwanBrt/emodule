import { Suspense } from "react";
import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { AngketForm } from "@/components/instruments/angket-form";
import { AppShell } from "@/components/layout/app-shell";
import { requireSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Angket Respons Siswa",
};

async function AngketContent() {
  const user = await requireSessionUser();
  const initialScores: Record<number, number> = {};
  let initialComments = { helpful: "", difficulty: "", suggestion: "" };

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data: responses } = await supabase
      .from("survey_responses")
      .select("item_no, score")
      .eq("user_id", user.id);

    for (const row of responses ?? []) {
      initialScores[row.item_no] = row.score;
    }

    const { data: comment } = await supabase
      .from("survey_comments")
      .select("helpful, difficulty, suggestion")
      .eq("user_id", user.id)
      .maybeSingle();

    if (comment) {
      initialComments = {
        helpful: comment.helpful ?? "",
        difficulty: comment.difficulty ?? "",
        suggestion: comment.suggestion ?? "",
      };
    }
  }

  return (
    <AppShell user={user} activeSection="angket">
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <ClipboardList className="size-3.5" />
            <span>Angket Respons • 18 Butir</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Angket Respons Peserta Didik
          </h1>
          <p className="text-base text-muted-foreground">
            Diisi setelah menyelesaikan posttest. Pilih skala yang paling sesuai
            dengan pengalamanmu menggunakan e-modul ini.
          </p>
        </section>

        <AngketForm
          initialScores={initialScores}
          initialComments={initialComments}
        />
      </div>
    </AppShell>
  );
}

export default function AngketPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat angket respons...
        </div>
      }
    >
      <AngketContent />
    </Suspense>
  );
}
