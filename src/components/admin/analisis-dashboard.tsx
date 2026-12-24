"use client";

import Papa from "papaparse";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { ChemAnalyticsPanel } from "@/components/admin/chem-analytics-panel";
import { Button } from "@/components/ui/button";
import { sanitizeCsvRows } from "@/lib/admin/csv-utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminAnalyticsPayload } from "@/lib/admin/actions";

function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) {
    toast.info("Belum ada data untuk diekspor.");
    return;
  }
  const csv = Papa.unparse(sanitizeCsvRows(rows));
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AnalisisDashboard({ data }: { data: AdminAnalyticsPayload }) {
  const exportPerStudent = () => {
    downloadCsv(
      "rekap-per-siswa-emodul.csv",
      data.studentRows.map((r) => ({
        kode_kelas: r.classCode,
        kode_siswa: r.code,
        pretest: r.pretest ?? "",
        posttest: r.posttest ?? "",
        n_gain: r.nGain ?? "tidak dapat dihitung",
        kategori_ngain: r.nGainCategory,
        pertanyaan_tanya_chem: r.aiQuestionCount,
      }))
    );
  };

  const exportPerItem = () => {
    downloadCsv(
      "analisis-butir-tryout-emodul.csv",
      data.itemAnalysis.map((item) => ({
        nomor: item.number,
        indikator: item.indicator,
        level: item.level,
        kunci: item.key,
        r_hitung: item.validity.r ?? item.validity.label,
        r_tabel: item.validity.rTable ?? "",
        validitas: item.validity.label,
        kesukaran_p: item.difficulty.p ?? "",
        kategori_kesukaran: item.difficulty.category,
        daya_pembeda_d: item.discrimination.d ?? "",
        kategori_daya_pembeda: item.discrimination.category,
        pengecoh_berfungsi: item.distractors
          .filter((d) => !d.isKey && d.effective)
          .map((d) => `${d.option}(${d.percentage}%)`)
          .join("; "),
      }))
    );
  };

  const exportAiLogs = () => {
    downloadCsv(
      "log-interaksi-tanya-chem.csv",
      data.aiUsage.recentLogs.map((l) => ({
        waktu: l.createdAt,
        kode_akun: l.userCode,
        konteks_halaman: l.pageSlug,
        pertanyaan: l.question,
        jawaban_chem: l.answer,
        dilaporkan_kurang_tepat: l.reported ? "Ya" : "Tidak",
      }))
    );
  };

  return (
    <div className="space-y-6">
      {/* Strip Metrik Utama */}
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <dt className="text-xs text-muted-foreground">Validasi Ahli Materi</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight text-primary">
            {data.validationMateri.result.percentage !== null
              ? `${data.validationMateri.result.percentage}%`
              : "—"}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.validationMateri.result.category} (
            {data.validationMateri.validatorCount} validator)
          </dd>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <dt className="text-xs text-muted-foreground">Validasi Ahli Media</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight text-primary">
            {data.validationMedia.result.percentage !== null
              ? `${data.validationMedia.result.percentage}%`
              : "—"}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.validationMedia.result.category} (
            {data.validationMedia.validatorCount} validator)
          </dd>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <dt className="text-xs text-muted-foreground">Respons Angket Siswa</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight text-primary">
            {data.surveySummary.result.percentage !== null
              ? `${data.surveySummary.result.percentage}%`
              : "—"}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.surveySummary.result.category} (
            {data.surveySummary.respondentCount} siswa)
          </dd>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <dt className="text-xs text-muted-foreground">
            Reliabilitas Tryout (KR-20)
          </dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight text-primary">
            {data.kr20.kr20 !== null ? data.kr20.kr20 : "—"}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.kr20.label} ({data.tryoutParticipantCount} peserta)
          </dd>
        </div>

        <div className="rounded-2xl border border-primary/25 bg-accent/40 p-5 shadow-sm">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            Interaksi Tanya CHEM
          </dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight text-primary">
            {data.aiUsage.totalQuestions}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.aiUsage.activeStudentCount} siswa aktif ·{" "}
            {data.aiUsage.reportedCount} dilaporkan
          </dd>
        </div>
      </dl>

      {/* Co-Pilot AI Peneliti & Guru: CHEM Analytics */}
      <ChemAnalyticsPanel />

      {/* Uji Hipotesis & Normalitas */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground">
            One-Sample t-test (KKTP 80, satu arah, α = 0,05)
          </h2>
          <p className="font-mono text-xs text-muted-foreground">
            n = {data.tTest.n} · rata-rata = {data.tTest.mean ?? "—"} · s ={" "}
            {data.tTest.stdDev ?? "—"}
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            t = {data.tTest.tStat ?? "—"} · df = {data.tTest.df ?? "—"} · p ={" "}
            {data.tTest.pOneTailed ?? "—"}
          </p>
          <p className="pt-1 text-sm font-medium text-foreground">
            {data.tTest.label}
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground">
            Uji Normalitas Shapiro-Wilk (Informasi Tambahan)
          </h2>
          <p className="font-mono text-xs text-muted-foreground">
            W = {data.shapiroWilk.w ?? "—"} · p ={" "}
            {data.shapiroWilk.pValue ?? "—"}
          </p>
          <p className="pt-1 text-sm font-medium text-foreground">
            {data.shapiroWilk.label}
          </p>
        </div>
      </section>

      {/* Rekap Per Siswa */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Rekap Hasil Belajar, N-Gain &amp; Aktivitas AI per Siswa
            </h2>
            <p className="text-xs text-muted-foreground">
              Nilai tes = benar/20 × 100. Pre = 100 ditandai tidak dapat
              dihitung.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportPerStudent}
            className="h-9 rounded-xl text-xs"
          >
            Ekspor CSV Siswa
          </Button>
        </div>

        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kelas</TableHead>
                <TableHead>Kode Siswa</TableHead>
                <TableHead>Pretest</TableHead>
                <TableHead>Posttest</TableHead>
                <TableHead>N-Gain</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Tanya CHEM</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.studentRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-6 text-center text-muted-foreground"
                  >
                    Belum ada data siswa.
                  </TableCell>
                </TableRow>
              ) : (
                data.studentRows.map((row) => (
                  <TableRow key={`${row.classCode}-${row.code}`}>
                    <TableCell className="font-mono text-xs">
                      {row.classCode}
                    </TableCell>
                    <TableCell className="font-mono font-medium">
                      {row.code}
                    </TableCell>
                    <TableCell>{row.pretest ?? "—"}</TableCell>
                    <TableCell>{row.posttest ?? "—"}</TableCell>
                    <TableCell>{row.nGain ?? "—"}</TableCell>
                    <TableCell>{row.nGainCategory}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.aiQuestionCount}x
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Log Interaksi Tanya CHEM */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Log Pertanyaan Tanya CHEM Terbaru (
              {data.aiUsage.recentLogs.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Memantau pertanyaan kimia siswa dan jawaban AI yang ditandai
              kurang tepat.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportAiLogs}
            className="h-9 rounded-xl text-xs"
          >
            Ekspor CSV Log AI
          </Button>
        </div>

        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-36">Waktu</TableHead>
                <TableHead className="w-28">Akun</TableHead>
                <TableHead className="w-44">Halaman</TableHead>
                <TableHead>Pertanyaan Siswa</TableHead>
                <TableHead className="w-24">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.aiUsage.recentLogs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-6 text-center text-muted-foreground"
                  >
                    Belum ada log percakapan Tanya CHEM.
                  </TableCell>
                </TableRow>
              ) : (
                data.aiUsage.recentLogs.slice(0, 15).map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString("id-ID", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold">
                      {log.userCode}
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-xs text-muted-foreground">
                      {log.pageSlug}
                    </TableCell>
                    <TableCell className="max-w-md truncate text-sm">
                      {log.question}
                    </TableCell>
                    <TableCell className="text-xs">
                      {log.reported ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                          Dilaporkan
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Normal</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Analisis Butir Tryout */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Analisis Butir Soal Tryout ({data.itemAnalysis.length} Butir)
            </h2>
            <p className="text-xs text-muted-foreground">
              Validitas (point-biserial), Kesukaran (P), Daya Pembeda (D, 27%),
              dan Pengecoh (≥ 5%).
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportPerItem}
            className="h-9 rounded-xl text-xs"
          >
            Ekspor CSV Butir
          </Button>
        </div>

        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">No</TableHead>
                <TableHead>Indikator</TableHead>
                <TableHead>r Hitung</TableHead>
                <TableHead>Validitas</TableHead>
                <TableHead>Kesukaran (P)</TableHead>
                <TableHead>Daya Pembeda (D)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.itemAnalysis.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-6 text-center text-muted-foreground"
                  >
                    Belum ada soal tryout di database.
                  </TableCell>
                </TableRow>
              ) : (
                data.itemAnalysis.map((item) => (
                  <TableRow key={item.number}>
                    <TableCell className="font-mono text-xs">
                      {item.number}
                    </TableCell>
                    <TableCell>
                      {item.indicator} ({item.level})
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {item.validity.r ?? "—"}
                    </TableCell>
                    <TableCell>{item.validity.label}</TableCell>
                    <TableCell>
                      {item.difficulty.p ?? "—"} ({item.difficulty.category})
                    </TableCell>
                    <TableCell>
                      {item.discrimination.d ?? "—"} (
                      {item.discrimination.category})
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
