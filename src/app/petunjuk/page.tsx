import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Petunjuk Penggunaan",
};

const GUIDE_ITEMS = [
  {
    title: "Tujuan Pembelajaran",
    desc: "Memuat Capaian Pembelajaran Fase F, Tujuan Pembelajaran 11.4, serta indikator 11.4.1–11.4.5.",
  },
  {
    title: "Peta Konsep",
    desc: "Menampilkan hubungan antarkonsep kesetimbangan dinamis, Kc, Kp, pergeseran kesetimbangan, dan industri.",
  },
  {
    title: "Materi Pembelajaran (4 Submateri)",
    desc: "Pelajari berurutan dari Konsep Dasar, Tetapan Kc, Tetapan Kp, hingga Pergeseran & Industri. Tandai selesai setelah dibaca.",
  },
  {
    title: "Tanya CHEM",
    desc: "Tombol pendamping belajar pada halaman Materi, LKPD, dan Latihan untuk membantu memahami langkah penyelesaian. Otomatis disembunyikan saat tes.",
  },
  {
    title: "LKPD (1–3)",
    desc: "Lembar kerja pemecahan masalah kelompok. Jawaban tersimpan ke akun dan tetap aman saat halaman dimuat ulang.",
  },
  {
    title: "Latihan, Kuis & Evaluasi",
    desc: "Latihan mengasah hitungan tiap submateri, Kuis memberikan umpan balik langsung & pengaturan suara, Evaluasi mengukur penguasaan akhir.",
  },
  {
    title: "Rangkuman & Refleksi",
    desc: "Berisi 7 poin inti kesetimbangan kimia serta 4 pertanyaan refleksi diri setelah belajar.",
  },
  {
    title: "Pretest, Posttest & Angket",
    desc: "Tes penelitian dibuka oleh guru/peneliti dan hanya dapat dikirim satu kali. Setelah posttest, isi Angket Respons Siswa.",
  },
] as const;

async function PetunjukContent() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user} activeSection="petunjuk">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Panduan Belajar"
          title="Petunjuk Penggunaan"
          description="Urutan belajar yang disarankan: Pretest → Petunjuk & Tujuan → Materi berurutan (beserta LKPD, Latihan, dan Tanya CHEM) → Kuis → Evaluasi → Rangkuman & Refleksi → Posttest → Angket Respons."
        />

        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {GUIDE_ITEMS.map((item, idx) => (
            <div
              key={item.title}
              className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-primary">
                0{idx + 1}
              </span>
              <div className="space-y-1">
                <dt className="text-sm font-bold text-foreground sm:text-base">
                  {item.title}
                </dt>
                <dd className="text-sm leading-relaxed text-muted-foreground">
                  {item.desc}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="flex justify-end">
          <Button
            render={<Link href="/tujuan" />}
            size="lg"
            className="h-11 gap-2 rounded-xl px-5 text-sm font-semibold shadow-sm shadow-primary/25"
          >
            Lanjut ke Tujuan Pembelajaran
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </AppShell>
  );
}

export default function PetunjukPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat petunjuk...
        </div>
      }
    >
      <PetunjukContent />
    </Suspense>
  );
}
