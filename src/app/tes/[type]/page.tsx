import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ClipboardCheck, Lock } from "lucide-react";
import { TestRunner } from "@/components/instruments/test-runner";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
      <div className="space-y-6">
        <section className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <ClipboardCheck className="size-3.5" />
            <span>Tes Penelitian • Tanpa Tanya CHEM</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {label}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Kerjakan secara mandiri. Jawaban tersimpan otomatis dan pengiriman
            hanya dapat dilakukan satu kali.
          </p>
        </section>

        {session.status === "not_configured" && (
          <Card className="border border-amber-300/70 bg-amber-50">
            <CardContent className="pt-4 text-sm text-amber-950">
              Supabase belum dikonfigurasi di <code>.env.local</code>.
            </CardContent>
          </Card>
        )}

        {(session.status === "closed" || session.status === "empty") && (
          <Card className="border border-border/80 text-center">
            <CardHeader className="items-center space-y-2">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Lock className="size-6" />
              </span>
              <CardTitle className="text-xl font-semibold">
                {label} Belum Dibuka
              </CardTitle>
              <CardDescription className="max-w-md text-base">
                {session.status === "empty"
                  ? "Soal untuk set tes ini belum dipilih oleh peneliti/guru."
                  : "Tes ini hanya dapat diakses saat dibuka oleh guru/peneliti melalui Panel Admin."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button render={<Link href="/" />} variant="outline" size="lg">
                Kembali ke Beranda
              </Button>
            </CardContent>
          </Card>
        )}

        {session.status === "submitted" && (
          <Card className="border border-primary/25 bg-primary/5 text-center">
            <CardHeader className="items-center space-y-2">
              <CheckCircle2 className="size-10 text-primary" />
              <CardTitle className="text-xl font-bold">
                Anda Sudah Mengirim {label}
              </CardTitle>
              <CardDescription className="text-base text-foreground/85">
                Dikirim pada:{" "}
                {session.submittedAt
                  ? new Date(session.submittedAt).toLocaleString("id-ID")
                  : "-"}
                . Pengiriman ulang tidak diizinkan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button render={<Link href="/" />} size="lg">
                Kembali ke Beranda
              </Button>
            </CardContent>
          </Card>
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
