import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileSpreadsheet } from "lucide-react";
import { LkpdForm } from "@/components/activities/lkpd-form";
import { AppShell } from "@/components/layout/app-shell";
import { TanyaChemWidget } from "@/components/tutor/tanya-chem-widget";
import { requireSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const LKPD_TITLES: Record<1 | 2 | 3, string> = {
  1: "LKPD 1: Konsep Dasar Kesetimbangan (TODO-KONTEN)",
  2: "LKPD 2: Menghitung Tetapan Kesetimbangan (Kc dan Kp)",
  3: "LKPD 3: Pergeseran Kesetimbangan & Le Chatelier (TODO-KONTEN)",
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
      <div className="space-y-6">
        <nav aria-label="Pilih LKPD" className="flex gap-2 overflow-x-auto pb-1">
          {([1, 2, 3] as const).map((num) => (
            <Link
              key={num}
              href={`/lkpd/${num}`}
              className={`shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                num === lkpdNo
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground/80 hover:border-primary/40"
              }`}
            >
              LKPD {num}
              {num === 2 ? " (Kc & Kp)" : " (TODO-KONTEN)"}
            </Link>
          ))}
        </nav>

        <section className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <FileSpreadsheet className="size-3.5" />
            <span>Lembar Kerja Peserta Didik</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {LKPD_TITLES[lkpdNo]}
          </h1>
        </section>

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
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat LKPD...
        </div>
      }
    >
      <LkpdContent params={params} />
    </Suspense>
  );
}
