import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ValidasiForm } from "@/components/instruments/validasi-form";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { EXPERT_TYPE_LABELS } from "@/lib/auth/constants";
import { requireSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Lembar Validasi",
  description:
    "Ruang kerja validator ahli materi dan ahli media E-Modul Kesetimbangan Kimia.",
};

async function ValidasiContent() {
  const user = await requireSessionUser(["validator", "admin"]);
  const activeType: "materi" | "media" =
    user.expertType === "media" ? "media" : "materi";
  const isAdminPreview = user.role === "admin";

  const initialScores: Record<number, number> = {};
  let initialSummary = {
    validatorName: "",
    validatorNip: "",
    validatedAt: new Date().toISOString().slice(0, 10),
    comment: "",
    verdict: "revisi" as "tanpa_revisi" | "revisi" | "belum_layak",
  };

  if (isSupabaseConfigured() && user.role === "validator") {
    const supabase = await createServerSupabaseClient();
    const { data: valRows } = await supabase
      .from("validations")
      .select("item_no, score")
      .eq("validator_id", user.id)
      .eq("type", activeType);

    for (const row of valRows ?? []) {
      initialScores[row.item_no] = row.score;
    }

    const { data: summary } = await supabase
      .from("validation_summaries")
      .select("validator_name, validator_nip, validated_at, comment, verdict")
      .eq("validator_id", user.id)
      .maybeSingle();

    if (summary) {
      initialSummary = {
        validatorName: summary.validator_name ?? "",
        validatorNip: summary.validator_nip ?? "",
        validatedAt:
          summary.validated_at ?? new Date().toISOString().slice(0, 10),
        comment: summary.comment ?? "",
        verdict:
          (summary.verdict as "tanpa_revisi" | "revisi" | "belum_layak") ??
          "revisi",
      };
    }
  }

  return (
    <AppShell user={user} activeSection="validasi">
      <div className="max-w-3xl space-y-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {user.expertType
                ? EXPERT_TYPE_LABELS[user.expertType]
                : "Pratinjau Admin (Ahli Materi)"}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Lembar Validasi E-Modul
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              Tinjau seluruh halaman e-modul terlebih dahulu sebelum mengisi
              penilaian di bawah ini.
            </p>
          </div>

          <Button
            render={<Link href="/" />}
            variant="outline"
            size="sm"
            className="h-9 px-3.5"
          >
            Buka Halaman E-Modul
          </Button>
        </header>

        <ValidasiForm
          type={activeType}
          readOnlyPreview={isAdminPreview}
          initialScores={initialScores}
          initialSummary={initialSummary}
        />
      </div>
    </AppShell>
  );
}

export default function ValidasiPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat halaman validasi...
        </div>
      }
    >
      <ValidasiContent />
    </Suspense>
  );
}
