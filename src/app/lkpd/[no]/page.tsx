import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Compass } from "lucide-react";
import { LkpdForm } from "@/components/activities/lkpd-form";
import { PageHeader } from "@/components/layout/page-header";
import { AppShell } from "@/components/layout/app-shell";
import { TanyaChemWidget } from "@/components/tutor/tanya-chem-widget";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const LKPD_TITLES: Record<1 | 2 | 3, string> = {
  1: "LKPD 1 — Konsep Dasar Kesetimbangan",
  2: "LKPD 2 — Menghitung Tetapan Kesetimbangan (Kc dan Kp)",
  3: "LKPD 3 — Pergeseran Kesetimbangan & Le Chatelier",
};

const LKPD_SHORT: Record<1 | 2 | 3, string> = {
  1: "Konsep Dasar",
  2: "Tetapan Kc & Kp",
  3: "Pergeseran & Le Chatelier",
};

const LKPD_MATERI_HREF: Record<1 | 2 | 3, string> = {
  1: "/materi/konsep-dasar",
  2: "/materi/kc",
  3: "/materi/pergeseran",
};

const PBL_STEPS = [
  "Orientasi peserta didik pada masalah kontekstual",
  "Mengorganisasikan diskusi kelompok",
  "Penyelidikan dan perhitungan bertahap",
  "Menyusun analisis dan kesimpulan",
  "Refleksi proses pemecahan masalah",
] as const;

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
        {/* Pemilih 3 Kartu LKPD */}
        <nav
          aria-label="Pilih LKPD"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {([1, 2, 3] as const).map((num) => {
            const active = num === lkpdNo;
            return (
              <Link
                key={num}
                href={`/lkpd/${num}`}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all ${
                  active
                    ? "border-primary bg-card font-semibold text-primary shadow-md shadow-primary/10 ring-1 ring-primary/30"
                    : "border-border bg-card/70 text-muted-foreground hover:border-primary/35 hover:bg-card hover:text-foreground"
                }`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-accent text-primary"
                  }`}
                >
                  0{num}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold">LKPD {num}</p>
                  <p className="truncate text-[11px] opacity-80">
                    {LKPD_SHORT[num]}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>

        <PageHeader
          eyebrow="Lembar Kerja Peserta Didik · Problem Based Learning"
          title={LKPD_TITLES[lkpdNo]}
          description="Diskusikan bersama kelompokmu. Seluruh isian tersimpan ke akun dan dapat diperbarui sebelum dikumpulkan."
        />

        {/* Layout 2 Kolom Desktop */}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <LkpdForm
            lkpdNo={lkpdNo}
            classNameLabel={user.className ?? user.classCode ?? "Kelas XI SMA"}
            initialGroupName={existing?.group_name ?? ""}
            initialMembers={existing?.members ?? user.code}
            initialData={existing?.data ?? {}}
            initialUpdatedAt={existing?.updated_at ?? null}
          />

          <aside className="space-y-4 xl:sticky xl:top-24">
            <TanyaChemWidget pageContext={LKPD_TITLES[lkpdNo]} />

            <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2 text-primary">
                <Compass className="size-4" />
                <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Alur Problem Based Learning
                </p>
              </div>
              <ol className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                {PBL_STEPS.map((step, i) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-[10px] font-bold text-primary">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <Button
                render={<Link href={LKPD_MATERI_HREF[lkpdNo]} />}
                variant="outline"
                size="sm"
                className="mt-1 h-9 w-full gap-2 rounded-xl text-xs font-semibold"
              >
                <BookOpen className="size-3.5 text-primary" />
                Baca Materi Pendukung
              </Button>
            </div>
          </aside>
        </div>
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
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat LKPD...
        </div>
      }
    >
      <LkpdContent params={params} />
    </Suspense>
  );
}
