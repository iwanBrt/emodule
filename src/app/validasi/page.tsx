import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, Eye } from "lucide-react";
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
        validatedAt: summary.validated_at ?? "",
        comment: summary.comment ?? "",
        verdict:
          (summary.verdict as "tanpa_revisi" | "revisi" | "belum_layak") ??
          "revisi",
      };
    }
  }

  return (
    <AppShell user={user} activeSection="validasi">
      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <ClipboardCheck className="size-3.5" />
                <span>
                  Validator •{" "}
                  {user.expertType
                    ? EXPERT_TYPE_LABELS[user.expertType]
                    : "Pratinjau Admin (Ahli Materi)"}
                </span>
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Lembar Validasi E-Modul
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Silakan coba seluruh halaman e-modul terlebih dahulu sebelum
                mengisi penilaian di bawah ini.
              </p>
            </div>

            <Button
              render={<Link href="/" />}
              size="sm"
              className="h-9 gap-1.5 px-3.5"
            >
              <Eye className="size-4" />
              <span>Coba Halaman E-Modul</span>
            </Button>
          </div>
        </section>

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
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat halaman validasi...
        </div>
      }
    >
      <ValidasiContent />
    </Suspense>
  );
}
