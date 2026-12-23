import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { AppShell } from "@/components/layout/app-shell";
import { ProgressToggle } from "@/components/progress/progress-toggle";
import { TanyaChemWidget } from "@/components/tutor/tanya-chem-widget";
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
      <div className="space-y-6">
        <PageHeader
          eyebrow="Intisari Materi"
          title="Rangkuman"
          description="Tujuh poin inti materi Kesetimbangan Kimia yang perlu dikuasai."
        />

        <ol className="grid gap-3.5 md:grid-cols-2">
          {SUMMARY_POINTS.map((point, index) => (
            <li
              key={point}
              className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:items-center sm:p-5"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-primary">
                0{index + 1}
              </span>
              <p className="text-base leading-7 text-foreground">{point}</p>
            </li>
          ))}
        </ol>

        <TanyaChemWidget pageContext="Rangkuman Kesetimbangan Kimia" />

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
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
            className="h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
          >
            Lanjut ke Refleksi Siswa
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
