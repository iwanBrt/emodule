import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, HelpCircle, Target } from "lucide-react";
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
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <Target className="size-3.5" />
            <span>Kurikulum Merdeka • Fase F (Kelas XI)</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Capaian &amp; Tujuan Pembelajaran
          </h1>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border border-primary/25 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-primary">
                Capaian Pembelajaran (CP) Fase F
              </CardTitle>
              <CardDescription className="text-base leading-relaxed text-foreground">
                Menganalisis kesetimbangan kimia dan penerapannya.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border border-border/80">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">
                Tujuan Pembelajaran (TP 11.4)
              </CardTitle>
              <CardDescription className="text-base leading-relaxed text-foreground/90">
                Murid mampu menganalisis pergerakan partikel zat sebelum dan
                sesudah reaksi untuk memahami konsep kesetimbangan kimia.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Card className="border border-border/80">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Indikator Tujuan Pembelajaran (11.4.1 – 11.4.5)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {INDICATORS.map((ind) => (
              <Link
                key={ind.code}
                href={ind.href}
                className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/25 p-3.5 transition-colors hover:border-primary/40 hover:bg-secondary/30"
              >
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-primary">
                    Indikator {ind.code}
                  </p>
                  <p className="text-base leading-relaxed text-foreground">
                    {ind.text}
                  </p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="border border-border/80 bg-secondary/25">
          <CardHeader>
            <div className="flex items-center gap-2">
              <HelpCircle className="size-5 text-primary" />
              <CardTitle className="text-base font-semibold">
                Pertanyaan Pemantik (Modul Ajar)
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal space-y-2 pl-5 text-base leading-relaxed text-foreground/90">
              {SPARK_QUESTIONS.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            render={<Link href="/peta-konsep" />}
            size="lg"
            className="h-11 gap-2 px-4"
          >
            <span>Lanjut ke Peta Konsep</span>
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
