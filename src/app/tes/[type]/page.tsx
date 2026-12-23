import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, Lock } from "lucide-react";
import { TestRunner } from "@/components/instruments/test-runner";
import { PageHeader } from "@/components/layout/page-header";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";
import { loadTestSession, type TestType } from "@/lib/instruments/actions";

const TEST_LABELS: Record<TestType, string> = {
  tryout: "Tes Uji Coba (Tryout 40 Soal)",
  pretest: "Pretest Kesetimbangan Kimia",
  posttest: "Posttest Kesetimbangan Kimia",
};

const TEST_TABS: { type: TestType; label: string }[] = [
  { type: "pretest", label: "Pretest" },
  { type: "posttest", label: "Posttest" },
  { type: "tryout", label: "Tryout" },
];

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
      <div className="space-y-6">
        {!isActivelyTaking && (
          <nav
            aria-label="Pilih jenis tes"
            className="grid grid-cols-3 gap-1.5 rounded-2xl bg-muted p-1.5"
          >
            {TEST_TABS.map((t) => (
              <Link
                key={t.type}
                href={`/tes/${t.type}`}
                className={`rounded-xl py-2 text-center text-xs transition-all sm:text-sm ${
                  t.type === testType
                    ? "bg-background font-semibold text-primary shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        )}

        <PageHeader
          eyebrow="Tes Penelitian · Mandiri"
          title={label}
          description="Jawaban tersimpan otomatis. Pengiriman hanya dapat dilakukan satu kali dan fitur Tanya CHEM dinonaktifkan selama tes."
        />

        {session.status === "not_configured" && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-5 text-sm text-amber-950 shadow-sm">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />
            <p>
              Supabase belum dikonfigurasi di file{" "}
              <code className="font-mono text-xs">.env</code>.
            </p>
          </div>
        )}

        {(session.status === "closed" || session.status === "empty") && (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
              <Lock className="size-6" />
            </span>
            <h2 className="text-xl font-bold text-foreground">
              {label} Belum Dibuka
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {session.status === "empty"
                ? "Daftar soal untuk set tes ini belum ditetapkan oleh peneliti/guru."
                : "Tes ini hanya dapat dikerjakan saat dibuka oleh guru/peneliti melalui Panel Admin."}
            </p>
            <Button
              render={<Link href="/" />}
              variant="outline"
              size="lg"
              className="mt-1 h-10 rounded-xl px-5 text-sm font-semibold"
            >
              Kembali ke Beranda
            </Button>
          </div>
        )}

        {session.status === "submitted" && (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-emerald-300/60 bg-emerald-50/70 p-8 text-center shadow-sm sm:p-10">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
              <CheckCircle2 className="size-6" />
            </span>
            <h2 className="text-xl font-bold text-foreground">
              Jawaban {label} Sudah Dikirim
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Waktu kirim:{" "}
              <strong className="text-foreground">
                {session.submittedAt
                  ? new Date(session.submittedAt).toLocaleString("id-ID")
                  : "-"}
              </strong>
              . Pengiriman ulang tidak diizinkan.
            </p>
            <Button
              render={<Link href="/" />}
              variant="outline"
              size="lg"
              className="mt-1 h-10 rounded-xl px-5 text-sm font-semibold"
            >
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
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat halaman tes...
        </div>
      }
    >
      <TesContent params={params} />
    </Suspense>
  );
}
