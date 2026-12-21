import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ProgressToggle } from "@/components/progress/progress-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSessionUser } from "@/lib/auth/session";
import { getUserProgressSlugs } from "@/lib/progress/actions";

export const metadata: Metadata = {
  title: "Rangkuman",
};

const SUMMARY_POINTS = [
  "Kesetimbangan kimia merupakan keadaan ketika laju reaksi maju sama dengan laju reaksi balik.",
  "Kesetimbangan kimia bersifat dinamis karena kedua reaksi tetap berlangsung.",
  "Tetapan kesetimbangan konsentrasi dinyatakan dengan Kc, sedangkan tetapan kesetimbangan tekanan dinyatakan dengan Kp.",
  "Hubungan Kp dan Kc dinyatakan dengan persamaan Kp = Kc(RT)^Δn.",
  "Pergeseran kesetimbangan dipengaruhi oleh perubahan konsentrasi, tekanan, volume, dan suhu.",
  "Katalis mempercepat tercapainya kesetimbangan, tetapi tidak mengubah posisi kesetimbangan.",
  "Prinsip kesetimbangan kimia diterapkan dalam industri, salah satunya pada proses pembuatan amonia.",
] as const;

async function RangkumanContent() {
  const user = await requireSessionUser();
  const completedSlugs = await getUserProgressSlugs();
  const isCompleted = completedSlugs.includes("rangkuman");

  return (
    <AppShell user={user} activeSection="rangkuman">
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <Layers className="size-3.5" />
            <span>Penutup Materi</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Rangkuman Kesetimbangan Kimia
          </h1>
        </section>

        <Card className="border border-border/80">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              7 Poin Penting
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {SUMMARY_POINTS.map((point, index) => (
              <div
                key={point}
                className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/25 p-3.5"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {index + 1}
                </span>
                <p className="text-base leading-relaxed text-foreground">
                  {point}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <ProgressToggle
            itemSlug="rangkuman"
            initialCompleted={isCompleted}
            revalidateTarget="/rangkuman"
            label="Tandai rangkuman sudah dibaca"
          />
          <Button
            render={<Link href="/refleksi" />}
            size="lg"
            className="h-11 gap-2 px-4"
          >
            <CheckCircle2 className="size-4" />
            <span>Lanjut ke Refleksi Siswa</span>
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </AppShell>
  );
}

export default function RangkumanPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat rangkuman...
        </div>
      }
    >
      <RangkumanContent />
    </Suspense>
  );
}
