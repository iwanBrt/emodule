import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Capaian & Tujuan Pembelajaran",
};

const INDICATORS = [
  {
    code: "11.4.1",
    text: "Menjelaskan konsep dasar kesetimbangan kimia.",
    href: "/materi/konsep-dasar",
  },
  {
    code: "11.4.2",
    text: "Menganalisis pengaruh perubahan konsentrasi, suhu, dan tekanan terhadap posisi kesetimbangan.",
    href: "/materi/pergeseran",
  },
  {
    code: "11.4.3",
    text: "Menghitung Kc dari data.",
    href: "/materi/kc",
  },
  {
    code: "11.4.4",
    text: "Menghitung Kp dari data.",
    href: "/materi/kp",
  },
  {
    code: "11.4.5",
    text: "Menganalisis faktor pergeseran kesetimbangan dan penerapan prinsip Le Chatelier dalam industri.",
    href: "/materi/pergeseran",
  },
] as const;

const SPARK_QUESTIONS = [
  "Mengapa suatu reaksi kimia tidak selalu berlangsung sampai habis?",
  "Mengapa perubahan suhu dan tekanan dapat memengaruhi posisi kesetimbangan?",
  "Bagaimana cara menentukan nilai tetapan kesetimbangan (Kc dan Kp) dari data percobaan?",
] as const;

async function TujuanContent() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user} activeSection="tujuan">
      <div className="max-w-3xl space-y-10">
        <header className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Kurikulum Merdeka · Fase F (Kelas XI)
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Capaian &amp; Tujuan Pembelajaran
          </h1>
        </header>

        <section className="grid gap-6 border-y border-border py-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Capaian Pembelajaran (CP)
            </h2>
            <p className="text-base leading-7 text-foreground">
              Menganalisis kesetimbangan kimia dan penerapannya.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tujuan Pembelajaran (TP 11.4)
            </h2>
            <p className="text-base leading-7 text-foreground">
              Murid mampu menganalisis pergerakan partikel zat sebelum dan
              sesudah reaksi untuk memahami konsep kesetimbangan kimia.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-foreground">
            Indikator Ketercapaian Tujuan Pembelajaran
          </h2>
          <div className="divide-y divide-border border-y border-border">
            {INDICATORS.map((ind) => (
              <Link
                key={ind.code}
                href={ind.href}
                className="group flex items-baseline gap-4 py-3.5"
              >
                <span className="shrink-0 font-mono text-xs font-medium text-primary">
                  {ind.code}
                </span>
                <span className="text-base text-foreground group-hover:text-primary group-hover:underline">
                  {ind.text}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-foreground">
            Pertanyaan Pemantik
          </h2>
          <ol className="list-decimal space-y-2 pl-5 text-base leading-7 text-muted-foreground">
            {SPARK_QUESTIONS.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </section>

        <div className="flex justify-end">
          <Button
            render={<Link href="/peta-konsep" />}
            size="lg"
            className="h-10 px-4 text-sm font-medium"
          >
            Lanjut ke Peta Konsep
          </Button>
        </div>
      </div>
    </AppShell>
  );
}

export default function TujuanPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat tujuan pembelajaran...
        </div>
      }
    >
      <TujuanContent />
    </Suspense>
  );
}
