import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Network } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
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
      <div className="space-y-6">
        <PageHeader
          eyebrow="Struktur Materi"
          title="Peta Konsep Kesetimbangan Kimia"
          description="Ringkasan struktur konsep dalam empat submateri. Pilih kartu cabang untuk langsung membuka materi terkait."
        />

        {/* Simpul inti */}
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center gap-2.5 rounded-2xl border-2 border-primary bg-card px-5 py-3 text-sm font-bold text-foreground shadow-md shadow-primary/10 sm:text-base">
            <Network className="size-4 text-primary" />
            Kesetimbangan Kimia (Reaksi Reversibel · Sistem Tertutup)
          </div>
          <div className="h-5 w-0.5 bg-primary/30" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {CONCEPT_BRANCHES.map((branch) => (
            <Link
              key={branch.code}
              href={branch.href}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    {branch.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    Buka materi
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
                <h2 className="text-base font-bold text-foreground">
                  {branch.title}
                </h2>
                <ul className="space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                  {branch.nodes.map((node) => (
                    <li key={node} className="flex items-start gap-2">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/70" />
                      <span>{node}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Link>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <p>
            <strong>TODO-KONTEN:</strong> Diagram grafis peta konsep final dari
            pengembang akan disematkan di halaman ini setelah diverifikasi ahli
            media dan ahli materi.
          </p>
        </div>

        <div className="flex justify-end">
          <Button
            render={<Link href="/materi/konsep-dasar" />}
            size="lg"
            className="h-11 gap-2 rounded-xl px-5 text-sm font-semibold shadow-sm shadow-primary/25"
          >
            Mulai Submateri 1: Konsep Dasar
            <ArrowRight className="size-4" />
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
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat peta konsep...
        </div>
      }
    >
      <PetaKonsepContent />
    </Suspense>
  );
}
