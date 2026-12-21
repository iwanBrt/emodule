import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  FlaskConical,
  Layers,
  ListChecks,
  MessageSquareQuote,
  Network,
  Sparkles,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Petunjuk Penggunaan",
};

const GUIDE_ITEMS = [
  {
    icon: Target,
    title: "CP & Tujuan Pembelajaran",
    desc: "Memuat Capaian Pembelajaran Fase F, Tujuan Pembelajaran 11.4, serta indikator 11.4.1–11.4.5 yang harus dicapai.",
  },
  {
    icon: Network,
    title: "Peta Konsep",
    desc: "Menampilkan hubungan antarkonsep kesetimbangan dinamis, Kc, Kp, pergeseran kesetimbangan, dan proses industri.",
  },
  {
    icon: BookOpen,
    title: "Materi Pembelajaran (4 Submateri)",
    desc: "Pelajari berurutan dari Konsep Dasar, Tetapan Kc, Tetapan Kp, hingga Pergeseran & Industri. Tandai selesai setelah membaca.",
  },
  {
    icon: Sparkles,
    title: "Tanya CHEM",
    desc: "Tombol pendamping belajar yang muncul di Materi, LKPD, dan Latihan untuk membantu memahami langkah penyelesaian. Disembunyikan saat tes.",
  },
  {
    icon: FileSpreadsheet,
    title: "LKPD (1–3)",
    desc: "Lembar kerja pemecahan masalah kelompok. Jawaban tersimpan ke akun Anda dan tetap ada saat halaman dimuat ulang.",
  },
  {
    icon: ListChecks,
    title: "Latihan, Kuis & Evaluasi",
    desc: "Latihan membantu mengasah hitungan per submateri, Kuis memberikan umpan balik cepat & efek suara, sedangkan Evaluasi mengukur penguasaan akhir.",
  },
  {
    icon: Layers,
    title: "Rangkuman & Refleksi",
    desc: "Berisi 7 poin inti kesetimbangan kimia serta 4 pertanyaan refleksi diri setelah belajar.",
  },
  {
    icon: ClipboardCheck,
    title: "Pretest, Posttest & Angket",
    desc: "Tes penelitian dibuka oleh guru/peneliti dan hanya dapat dikirim satu kali. Setelah posttest, isi Angket Respons Siswa.",
  },
] as const;

async function PetunjukContent() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user} activeSection="petunjuk">
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <Compass className="size-3.5" />
            <span>Panduan Belajar</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Petunjuk Penggunaan E-Modul
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            Alur belajar yang disarankan: <strong>Pretest</strong> →{" "}
            <strong>Petunjuk &amp; Tujuan</strong> →{" "}
            <strong>Materi berurutan (+ LKPD, Latihan, Tanya CHEM)</strong> →{" "}
            <strong>Kuis</strong> → <strong>Evaluasi</strong> →{" "}
            <strong>Rangkuman &amp; Refleksi</strong> →{" "}
            <strong>Posttest</strong> → <strong>Angket Respons</strong>.
          </p>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          {GUIDE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="border border-border/80">
                <CardHeader>
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                      <Icon className="size-4" />
                    </span>
                    <CardTitle className="text-base font-semibold">
                      {item.title}
                    </CardTitle>
                  </div>
                  <CardDescription className="pt-1 text-sm leading-relaxed">
                    {item.desc}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FlaskConical className="size-4 text-primary" />
            <MessageSquareQuote className="size-4 text-primary" />
            <span>Siap melanjutkan ke Tujuan Pembelajaran?</span>
          </div>
          <Button
            render={<Link href="/tujuan" />}
            size="lg"
            className="h-11 gap-2 px-4"
          >
            <span>Lihat CP &amp; Tujuan</span>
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
