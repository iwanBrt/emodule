import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TesManager } from "@/components/admin/tes-manager";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";
import type { TestType } from "@/lib/instruments/actions";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Kontrol Tes Penelitian",
};

async function AdminTesContent() {
  const user = await requireSessionUser(["admin"]);

  const testSets: Record<
    TestType,
    {
      type: TestType;
      is_open: boolean;
      duration_min: number | null;
      question_ids: string[];
    }
  > = {
    tryout: { type: "tryout", is_open: false, duration_min: null, question_ids: [] },
    pretest: { type: "pretest", is_open: false, duration_min: null, question_ids: [] },
    posttest: { type: "posttest", is_open: false, duration_min: null, question_ids: [] },
  };

  let tryoutQuestions: {
    id: string;
    number: number;
    indicator: string;
    level: string;
    stem: string;
  }[] = [];

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabaseClient();
    const [{ data: setRows }, { data: qRows }] = await Promise.all([
      admin
        .from("test_sets")
        .select("type, is_open, duration_min, question_ids"),
      admin
        .from("questions")
        .select("id, number, indicator, level, stem")
        .eq("bank", "tryout")
        .order("number", { ascending: true }),
    ]);

    for (const row of setRows ?? []) {
      const t = row.type as TestType;
      if (t in testSets) {
        testSets[t] = {
          type: t,
          is_open: Boolean(row.is_open),
          duration_min: row.duration_min ?? null,
          question_ids: row.question_ids ?? [],
        };
      }
    }
    tryoutQuestions = qRows ?? [];
  }

  return (
    <AppShell user={user} activeSection="admin">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Kontrol Tes Penelitian
            </h1>
            <p className="text-sm text-muted-foreground">
              Kelola jadwal buka/tutup tryout, pretest, dan posttest serta
              pemilihan 20 butir soal valid.
            </p>
          </div>
          <Button render={<Link href="/admin" />} variant="outline" size="sm">
            <ArrowLeft className="size-4" />
            <span>Kembali ke Panel Admin</span>
          </Button>
        </div>

        <TesManager testSets={testSets} tryoutQuestions={tryoutQuestions} />
      </div>
    </AppShell>
  );
}

export default function AdminTesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat kontrol tes...
        </div>
      }
    >
      <AdminTesContent />
    </Suspense>
  );
}
