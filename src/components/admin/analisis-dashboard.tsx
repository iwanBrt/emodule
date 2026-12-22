"use client";

import Papa from "papaparse";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
  const csv = Papa.unparse(rows);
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

  return (
    <div className="space-y-10">
      {/* Strip Metrik Utama */}
      <dl className="grid divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="py-4 lg:pr-5">
          <dt className="text-xs text-muted-foreground">Validasi Ahli Materi</dt>
          <dd className="mt-1 text-2xl font-semibold text-foreground">
            {data.validationMateri.result.percentage !== null
              ? `${data.validationMateri.result.percentage}%`
              : "—"}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.validationMateri.result.category} (
            {data.validationMateri.validatorCount} validator)
          </dd>
        </div>

        <div className="py-4 lg:px-5">
          <dt className="text-xs text-muted-foreground">Validasi Ahli Media</dt>
          <dd className="mt-1 text-2xl font-semibold text-foreground">
            {data.validationMedia.result.percentage !== null
              ? `${data.validationMedia.result.percentage}%`
              : "—"}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.validationMedia.result.category} (
            {data.validationMedia.validatorCount} validator)
          </dd>
        </div>

        <div className="py-4 lg:px-5">
          <dt className="text-xs text-muted-foreground">Respons Angket Siswa</dt>
          <dd className="mt-1 text-2xl font-semibold text-foreground">
            {data.surveySummary.result.percentage !== null
              ? `${data.surveySummary.result.percentage}%`
              : "—"}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.surveySummary.result.category} (
            {data.surveySummary.respondentCount} siswa)
          </dd>
        </div>

        <div className="py-4 lg:pl-5">
          <dt className="text-xs text-muted-foreground">
            Reliabilitas Tryout (KR-20)
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-foreground">
            {data.kr20.kr20 !== null ? data.kr20.kr20 : "—"}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {data.kr20.label} ({data.tryoutParticipantCount} peserta)
          </dd>
        </div>
      </dl>

      {/* Uji Hipotesis & Normalitas */}
      <section className="grid gap-6 border-b border-border pb-8 sm:grid-cols-2">
        <div className="space-y-1.5">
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

        <div className="space-y-1.5">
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
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Rekap Hasil Belajar &amp; N-Gain per Siswa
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
            className="h-8 text-xs"
          >
            Ekspor CSV Siswa
          </Button>
        </div>

        <div className="border-y border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kelas</TableHead>
                <TableHead>Kode Siswa</TableHead>
                <TableHead>Pretest</TableHead>
                <TableHead>Posttest</TableHead>
                <TableHead>N-Gain</TableHead>
                <TableHead>Kategori</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.studentRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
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
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Analisis Butir Tryout */}
      <section className="space-y-3">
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
            className="h-8 text-xs"
          >
            Ekspor CSV Butir
          </Button>
        </div>

        <div className="border-y border-border">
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
