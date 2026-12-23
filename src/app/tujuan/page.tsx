import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, HelpCircle, Target } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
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
      <div className="space-y-6">
        <PageHeader
          eyebrow="Kurikulum Merdeka · Fase F (Kelas XI)"
          title="Capaian & Tujuan Pembelajaran"
          description="Arah kompetensi yang akan dicapai selama mempelajari E-Modul Kesetimbangan Kimia."
        />

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2.5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-primary">
                <Compass className="size-4" />
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider text-primary">
                Capaian Pembelajaran (CP)
              </h2>
            </div>
            <p className="text-base leading-7 font-medium text-foreground">
              Menganalisis kesetimbangan kimia dan penerapannya.
            </p>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-primary">
                <Target className="size-4" />
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider text-primary">
                Tujuan Pembelajaran (TP 11.4)
              </h2>
            </div>
            <p className="text-base leading-7 font-medium text-foreground">
              Murid mampu menganalisis pergerakan partikel zat sebelum dan
              sesudah reaksi untuk memahami konsep kesetimbangan kimia.
            </p>
          </div>
        </section>

        <div className="grid items-start gap-6 xl:grid-cols-12">
          <section className="space-y-3 xl:col-span-7">
            <h2 className="text-base font-bold text-foreground">
              Indikator Ketercapaian Tujuan Pembelajaran
            </h2>
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              {INDICATORS.map((ind) => (
                <Link
                  key={ind.code}
                  href={ind.href}
                  className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-accent/50"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="shrink-0 rounded-lg bg-accent px-2.5 py-1 font-mono text-xs font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      {ind.code}
                    </span>
                    <span className="text-sm font-medium text-foreground sm:text-base">
                      {ind.text}
                    </span>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border border-primary/25 bg-accent/40 p-5 sm:p-6 xl:col-span-5">
            <div className="flex items-center gap-2 text-primary">
              <HelpCircle className="size-4" />
              <h2 className="text-base font-bold text-foreground">
                Pertanyaan Pemantik
              </h2>
            </div>
            <ol className="space-y-2.5">
              {SPARK_QUESTIONS.map((q, idx) => (
                <li
                  key={q}
                  className="flex items-start gap-3 rounded-xl bg-card/85 px-4 py-3 text-sm leading-relaxed text-foreground"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-xs font-bold text-primary">
                    {idx + 1}
                  </span>
                  <span>{q}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="flex justify-end">
          <Button
            render={<Link href="/peta-konsep" />}
            size="lg"
            className="h-11 gap-2 rounded-xl px-5 text-sm font-semibold shadow-sm shadow-primary/25"
          >
            Lanjut ke Peta Konsep
            <ArrowRight className="size-4" />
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
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat tujuan pembelajaran...
        </div>
      }
    >
      <TujuanContent />
    </Suspense>
  );
}
