import { Suspense } from "react";
import type { Metadata } from "next";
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
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Angket Respons Peserta Didik
          </h1>
          <p className="text-base text-muted-foreground">
            Diisi setelah menyelesaikan posttest. Pilih skala yang paling sesuai
            dengan pengalaman menggunakan e-modul.
          </p>
        </header>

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
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat angket respons...
        </div>
      }
    >
      <AngketContent />
    </Suspense>
  );
}
