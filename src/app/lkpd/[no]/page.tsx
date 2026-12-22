import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LkpdForm } from "@/components/activities/lkpd-form";
import { AppShell } from "@/components/layout/app-shell";
import { TanyaChemWidget } from "@/components/tutor/tanya-chem-widget";
import { requireSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const LKPD_TITLES: Record<1 | 2 | 3, string> = {
  1: "LKPD 1 — Konsep Dasar Kesetimbangan",
  2: "LKPD 2 — Menghitung Tetapan Kesetimbangan (Kc dan Kp)",
  3: "LKPD 3 — Pergeseran Kesetimbangan & Le Chatelier",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ no: string }>;
}): Promise<Metadata> {
  const { no } = await params;
  const parsed = Number(no);
  if (parsed === 1 || parsed === 2 || parsed === 3) {
    return { title: `LKPD ${parsed}` };
  }
  return { title: "LKPD" };
}

async function LkpdContent({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  const { no } = await params;
  const parsed = Number(no);
  if (parsed !== 1 && parsed !== 2 && parsed !== 3) {
    notFound();
  }
  const lkpdNo = parsed as 1 | 2 | 3;

  const user = await requireSessionUser();
  let existing: {
    group_name: string;
    members: string;
    data: Record<string, string>;
    updated_at: string;
  } | null = null;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("lkpd_answers")
      .select("group_name, members, data, updated_at")
      .eq("user_id", user.id)
      .eq("lkpd_no", lkpdNo)
      .maybeSingle();

    if (data) {
      existing = {
        group_name: data.group_name ?? "",
        members: data.members ?? "",
        data: (data.data as Record<string, string>) ?? {},
        updated_at: data.updated_at,
      };
    }
  }

  return (
    <AppShell user={user} activeSection="lkpd">
      <div className="max-w-3xl space-y-8">
        <nav
          aria-label="Pilih LKPD"
          className="flex gap-5 overflow-x-auto border-b border-border"
        >
          {([1, 2, 3] as const).map((num) => (
            <Link
              key={num}
              href={`/lkpd/${num}`}
              className={`-mb-px shrink-0 border-b-2 py-2.5 text-xs transition-colors sm:text-sm ${
                num === lkpdNo
                  ? "border-foreground font-semibold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              LKPD {num}
            </Link>
          ))}
        </nav>

        <header className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Lembar Kerja Peserta Didik
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {LKPD_TITLES[lkpdNo]}
          </h1>
        </header>

        <TanyaChemWidget pageContext={LKPD_TITLES[lkpdNo]} />

        <LkpdForm
          lkpdNo={lkpdNo}
          classNameLabel={user.className ?? user.classCode ?? "Kelas XI SMA"}
          initialGroupName={existing?.group_name ?? ""}
          initialMembers={existing?.members ?? user.code}
          initialData={existing?.data ?? {}}
          initialUpdatedAt={existing?.updated_at ?? null}
        />
      </div>
    </AppShell>
  );
}

export default function LkpdPage({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat LKPD...
        </div>
      }
    >
      <LkpdContent params={params} />
    </Suspense>
  );
}
