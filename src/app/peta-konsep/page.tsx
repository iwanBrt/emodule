import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Peta Konsep",
};

const CONCEPT_BRANCHES = [
  {
    code: "01",
    title: "Konsep Dasar",
    href: "/materi/konsep-dasar",
    nodes: [
      "Reaksi reversibel (⇌) dan irreversibel (→)",
      "Kesetimbangan dinamis pada sistem tertutup (laju maju = laju balik)",
      "Konsentrasi pereaksi dan produk tetap terhadap waktu",
    ],
  },
  {
    code: "02",
    title: "Tetapan Kesetimbangan Konsentrasi (Kc)",
    href: "/materi/kc",
    nodes: [
      "Kc = [produk]^koefisien / [pereaksi]^koefisien",
      "Zat padat murni (s) dan cairan murni (l) tidak dimasukkan",
      "Makna nilai Kc terhadap komposisi setimbang",
    ],
  },
  {
    code: "03",
    title: "Tetapan Kesetimbangan Tekanan (Kp)",
    href: "/materi/kp",
    nodes: [
      "Berdasarkan tekanan parsial gas pada keadaan setimbang",
      "Hubungan Kp = Kc(RT)^Δn",
      "Δn = koefisien gas produk − koefisien gas pereaksi",
    ],
  },
  {
    code: "04",
    title: "Pergeseran Kesetimbangan & Industri",
    href: "/materi/pergeseran",
    nodes: [
      "Asas Le Chatelier: konsentrasi, tekanan, volume, dan suhu",
      "Katalis mempercepat setimbang tanpa mengubah posisi maupun nilai K",
      "Penerapan pada pembuatan amonia (proses Haber-Bosch)",
    ],
  },
] as const;

async function PetaKonsepContent() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user} activeSection="peta-konsep">
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Peta Konsep Kesetimbangan Kimia
          </h1>
          <p className="text-base text-muted-foreground">
            Ringkasan struktur konsep dalam empat submateri. Pilih judul cabang
            untuk membuka materi terkait.
          </p>
        </header>

        <div className="divide-y divide-border border-y border-border">
          {CONCEPT_BRANCHES.map((branch) => (
            <div key={branch.code} className="py-5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-muted-foreground">
                  {branch.code}
                </span>
                <Link
                  href={branch.href}
                  className="text-base font-semibold text-foreground hover:text-primary hover:underline"
                >
                  {branch.title}
                </Link>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-11 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {branch.nodes.map((node) => (
                  <li key={node}>{node}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="border-l-2 border-amber-500 pl-3.5 text-sm leading-relaxed text-muted-foreground">
          <strong className="text-foreground">TODO-KONTEN:</strong> Diagram
          grafis peta konsep final dari pengembang akan disematkan di halaman
          ini setelah diverifikasi ahli media dan ahli materi.
        </p>

        <div className="flex justify-end">
          <Button
            render={<Link href="/materi/konsep-dasar" />}
            size="lg"
            className="h-10 px-4 text-sm font-medium"
          >
            Mulai Submateri 1: Konsep Dasar
          </Button>
        </div>
      </div>
    </AppShell>
  );
}

export default function PetaKonsepPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat peta konsep...
        </div>
      }
    >
      <PetaKonsepContent />
    </Suspense>
  );
}
