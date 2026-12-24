import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Eye, ShieldCheck } from "lucide-react";
import { ValidasiForm } from "@/components/instruments/validasi-form";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { EXPERT_TYPE_LABELS } from "@/lib/auth/constants";
import { requireSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Dashboard Validasi Ahli",
  description:
    "Ruang kerja khusus validator ahli materi dan ahli media E-Modul Kesetimbangan Kimia.",
};

async function ValidasiContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const user = await requireSessionUser(["validator", "admin"]);
  const resolved = await searchParams;
  const tabRaw = Array.isArray(resolved.tab) ? resolved.tab[0] : resolved.tab;

  const isAdminPreview = user.role === "admin";
  const activeType: "materi" | "media" = isAdminPreview
    ? tabRaw === "media"
      ? "media"
      : "materi"
    : user.expertType === "media"
      ? "media"
      : "materi";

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
    const [{ data: valRows }, { data: summary }] = await Promise.all([
      supabase
        .from("validations")
        .select("item_no, score")
        .eq("validator_id", user.id)
        .eq("type", activeType),
      supabase
        .from("validation_summaries")
        .select("validator_name, validator_nip, validated_at, comment, verdict")
        .eq("validator_id", user.id)
        .maybeSingle(),
    ]);

    for (const row of valRows ?? []) {
      initialScores[row.item_no] = row.score;
    }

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

  const expertBadge = user.expertType
    ? `Ruang Kerja Validator · ${EXPERT_TYPE_LABELS[user.expertType]}`
    : `Pratinjau Peneliti · Instrumen ${activeType === "materi" ? "Ahli Materi (27 Butir)" : "Ahli Media (26 Butir)"}`;

  return (
    <AppShell user={user} activeSection="validasi">
      <div className="space-y-6">
        <PageHeader
          eyebrow={expertBadge}
          title={
            activeType === "materi"
              ? "Dashboard Validasi Ahli Materi"
              : "Dashboard Validasi Ahli Media"
          }
          description="Tinjau komponen produk e-modul melalui menu Inspeksi Produk di samping, kemudian berikan skor kelayakan pada setiap butir instrumen beserta saran perbaikan."
          rightSlot={
            <Button
              render={<Link href="/materi/konsep-dasar" />}
              variant="outline"
              size="lg"
              className="h-10 gap-2 rounded-xl border-white/30 bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur hover:bg-white/25 hover:text-white"
            >
              <Eye className="size-4" />
              Inspeksi Materi &amp; CHEM
            </Button>
          }
        />

        {/* Pemilih Tab Instrumen khusus Admin saat pratinjau */}
        {isAdminPreview && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-sm">
            <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground sm:text-sm">
              <ShieldCheck className="size-4 text-primary" />
              Pilih instrumen validasi yang ingin ditinjau:
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-muted p-1">
              <Link
                href="/validasi?tab=materi"
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  activeType === "materi"
                    ? "bg-background text-primary shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Ahli Materi (27 Butir)
              </Link>
              <Link
                href="/validasi?tab=media"
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  activeType === "media"
                    ? "bg-background text-primary shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Ahli Media (26 Butir)
              </Link>
            </div>
          </div>
        )}

        <ValidasiForm
          key={activeType}
          type={activeType}
          readOnlyPreview={isAdminPreview}
          initialScores={initialScores}
          initialSummary={initialSummary}
        />
      </div>
    </AppShell>
  );
}

export default function ValidasiPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat ruang kerja validator...
        </div>
      }
    >
      <ValidasiContent searchParams={searchParams} />
    </Suspense>
  );
}
