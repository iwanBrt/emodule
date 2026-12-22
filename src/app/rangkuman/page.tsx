import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { ProgressToggle } from "@/components/progress/progress-toggle";
import { Button } from "@/components/ui/button";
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
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Rangkuman
          </h1>
          <p className="text-base text-muted-foreground">
            Tujuh poin inti materi Kesetimbangan Kimia.
          </p>
        </header>

        <ol className="divide-y divide-border border-y border-border">
          {SUMMARY_POINTS.map((point, index) => (
            <li key={point} className="flex items-baseline gap-4 py-4">
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                0{index + 1}
              </span>
              <p className="text-base leading-7 text-foreground">{point}</p>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <ProgressToggle
            itemSlug="rangkuman"
            initialCompleted={isCompleted}
            revalidateTarget="/rangkuman"
            label="Tandai rangkuman selesai"
          />
          <Button
            render={<Link href="/refleksi" />}
            variant="outline"
            size="lg"
            className="h-10 px-4 text-sm font-medium"
          >
            Lanjut ke Refleksi Siswa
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
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat rangkuman...
        </div>
      }
    >
      <RangkumanContent />
    </Suspense>
  );
}
