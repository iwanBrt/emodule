import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TestRunner } from "@/components/instruments/test-runner";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";
import { loadTestSession, type TestType } from "@/lib/instruments/actions";

const TEST_LABELS: Record<TestType, string> = {
  tryout: "Tes Uji Coba (Tryout 40 Soal)",
  pretest: "Pretest Kesetimbangan Kimia",
  posttest: "Posttest Kesetimbangan Kimia",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}): Promise<Metadata> {
  const { type } = await params;
  if (type === "tryout" || type === "pretest" || type === "posttest") {
    return { title: TEST_LABELS[type] };
  }
  return { title: "Tes Penelitian" };
}

async function TesContent({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  if (type !== "tryout" && type !== "pretest" && type !== "posttest") {
    notFound();
  }
  const testType = type as TestType;
  const label = TEST_LABELS[testType];

  const user = await requireSessionUser();
  const session = await loadTestSession(testType);
  const isActivelyTaking = session.status === "active";

  return (
    <AppShell user={user} activeSection="tes" hideModuleNav={isActivelyTaking}>
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Tes Penelitian · Mandiri
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {label}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Jawaban tersimpan otomatis. Pengiriman hanya dapat dilakukan satu
            kali dan fitur Tanya CHEM dinonaktifkan selama tes.
          </p>
        </header>

        {session.status === "not_configured" && (
          <p className="border-l-2 border-amber-500 pl-3.5 text-sm text-amber-900">
            Supabase belum dikonfigurasi di file <code>.env</code>.
          </p>
        )}

        {(session.status === "closed" || session.status === "empty") && (
          <div className="space-y-4 border-y border-border py-8">
            <h2 className="text-lg font-semibold text-foreground">
              {label} Belum Dibuka
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {session.status === "empty"
                ? "Daftar soal untuk set tes ini belum ditetapkan oleh peneliti/guru."
                : "Tes ini hanya dapat dikerjakan saat dibuka oleh guru/peneliti melalui Panel Admin."}
            </p>
            <Button render={<Link href="/" />} variant="outline" size="lg">
              Kembali ke Beranda
            </Button>
          </div>
        )}

        {session.status === "submitted" && (
          <div className="space-y-4 border-y border-border py-8">
            <h2 className="text-lg font-semibold text-foreground">
              Jawaban {label} Sudah Dikirim
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Waktu kirim:{" "}
              {session.submittedAt
                ? new Date(session.submittedAt).toLocaleString("id-ID")
                : "-"}
              . Pengiriman ulang tidak diizinkan.
            </p>
            <Button render={<Link href="/" />} variant="outline" size="lg">
              Kembali ke Beranda
            </Button>
          </div>
        )}

        {session.status === "active" &&
          session.attemptId &&
          session.questions &&
          session.startedAt && (
            <TestRunner
              attemptId={session.attemptId}
              testLabel={label}
              questions={session.questions}
              initialChoices={session.savedChoices ?? {}}
              durationMin={session.durationMin ?? null}
              startedAt={session.startedAt}
            />
          )}
      </div>
    </AppShell>
  );
}

export default function TesPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat halaman tes...
        </div>
      }
    >
      <TesContent params={params} />
    </Suspense>
  );
}
