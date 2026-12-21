import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info, Network } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Peta Konsep",
};

const CONCEPT_BRANCHES = [
  {
    title: "1. Konsep Dasar",
    href: "/materi/konsep-dasar",
    nodes: [
      "Reaksi Reversibel (⇌) vs Irreversibel (→)",
      "Kesetimbangan Dinamis (sistem tertutup, v maju = v balik)",
      "Konsentrasi tetap terhadap waktu",
    ],
  },
  {
    title: "2. Tetapan Kesetimbangan Konsentrasi (Kc)",
    href: "/materi/kc",
    nodes: [
      "Kc = [produk]^koefisien / [pereaksi]^koefisien",
      "Padat murni (s) & cair murni (l) tidak masuk",
      "Makna nilai Kc (besar → dominan produk, kecil → dominan pereaksi)",
    ],
  },
  {
    title: "3. Tetapan Kesetimbangan Tekanan (Kp)",
    href: "/materi/kp",
    nodes: [
      "Berdasarkan tekanan parsial gas (P)",
      "Hubungan Kp = Kc (RT)^Δn",
      "Δn = koefisien gas produk − koefisien gas pereaksi",
    ],
  },
  {
    title: "4. Pergeseran & Penerapan Industri",
    href: "/materi/pergeseran",
    nodes: [
      "Asas Le Chatelier: konsentrasi, tekanan/volume, suhu",
      "Katalis mempercepat setimbang, tidak menggeser posisi",
      "Proses Haber-Bosch (pembuatan NH₃)",
    ],
  },
] as const;

async function PetaKonsepContent() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user} activeSection="peta-konsep">
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <Network className="size-3.5" />
            <span>Alur Hubungan Konsep</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Peta Konsep Kesetimbangan Kimia
          </h1>
          <p className="text-base text-muted-foreground">
            Ketuk salah satu cabang konsep untuk langsung membuka submateri
            terkait.
          </p>
        </section>

        {/* Simpul Utama */}
        <div className="flex flex-col items-center">
          <div className="w-full max-w-md rounded-2xl border-2 border-primary bg-primary px-5 py-4 text-center text-primary-foreground shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider opacity-90">
              Konsep Utama
            </p>
            <p className="mt-0.5 text-xl font-bold">KESETIMBANGAN KIMIA</p>
          </div>
          <div className="h-6 w-0.5 bg-primary/50" aria-hidden="true" />
        </div>

        {/* 4 Cabang Konsep */}
        <div className="grid gap-4 sm:grid-cols-2">
          {CONCEPT_BRANCHES.map((branch) => (
            <Link key={branch.title} href={branch.href} className="group block">
              <Card className="h-full border border-border/80 transition-colors group-hover:border-primary">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold text-primary">
                    {branch.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90">
                    {branch.nodes.map((node) => (
                      <li key={node}>{node}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/70 bg-amber-50 p-3.5 text-sm text-amber-950">
          <Info className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">
            <strong>TODO-KONTEN:</strong> Gambar/diagram grafis peta konsep
            final dari pengembang akan ditambahkan di sini setelah diverifikasi
            ahli media dan ahli materi.
          </p>
        </div>

        <div className="flex justify-end">
          <Button
            render={<Link href="/materi/konsep-dasar" />}
            size="lg"
            className="h-11 gap-2 px-4"
          >
            <span>Mulai Submateri 1: Konsep Dasar</span>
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
