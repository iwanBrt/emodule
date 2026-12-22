import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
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
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Petunjuk Penggunaan
          </h1>
          <p className="text-base leading-7 text-muted-foreground">
            Urutan belajar yang disarankan: Pretest → Petunjuk &amp; Tujuan →
            Materi berurutan (beserta LKPD, Latihan, dan Tanya CHEM) → Kuis →
            Evaluasi → Rangkuman &amp; Refleksi → Posttest → Angket Respons.
          </p>
        </header>

        <dl className="divide-y divide-border border-y border-border">
          {GUIDE_ITEMS.map((item, idx) => (
            <div
              key={item.title}
              className="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:gap-6"
            >
              <dt className="text-sm font-semibold text-foreground">
                <span className="mr-2 font-mono text-xs font-normal text-muted-foreground">
                  0{idx + 1}
                </span>
                {item.title}
              </dt>
              <dd className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.desc}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex justify-end">
          <Button
            render={<Link href="/tujuan" />}
            size="lg"
            className="h-10 px-4 text-sm font-medium"
          >
            Lanjut ke Tujuan Pembelajaran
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
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat petunjuk...
        </div>
      }
    >
      <PetunjukContent />
    </Suspense>
  );
}
