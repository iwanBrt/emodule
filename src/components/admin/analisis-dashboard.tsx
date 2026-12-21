"use client";

import Papa from "papaparse";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <div className="space-y-6">
      {/* Kartu Ringkasan Utama */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border border-border/80">
          <CardHeader className="pb-2">
            <CardDescription>Validasi Ahli Materi</CardDescription>
            <CardTitle className="text-2xl font-bold text-primary">
              {data.validationMateri.result.percentage !== null
                ? `${data.validationMateri.result.percentage}%`
                : "-"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {data.validationMateri.result.category} ({data.validationMateri.validatorCount} validator)
          </CardContent>
        </Card>

        <Card className="border border-border/80">
          <CardHeader className="pb-2">
            <CardDescription>Validasi Ahli Media</CardDescription>
            <CardTitle className="text-2xl font-bold text-primary">
              {data.validationMedia.result.percentage !== null
                ? `${data.validationMedia.result.percentage}%`
                : "-"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {data.validationMedia.result.category} ({data.validationMedia.validatorCount} validator)
          </CardContent>
        </Card>

        <Card className="border border-border/80">
          <CardHeader className="pb-2">
            <CardDescription>Respons Angket Siswa</CardDescription>
            <CardTitle className="text-2xl font-bold text-primary">
              {data.surveySummary.result.percentage !== null
                ? `${data.surveySummary.result.percentage}%`
                : "-"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {data.surveySummary.result.category} ({data.surveySummary.respondentCount} siswa)
          </CardContent>
        </Card>

        <Card className="border border-border/80">
          <CardHeader className="pb-2">
            <CardDescription>Reliabilitas Tryout (KR-20)</CardDescription>
            <CardTitle className="text-2xl font-bold text-primary">
              {data.kr20.kr20 !== null ? data.kr20.kr20 : "-"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {data.kr20.label} ({data.tryoutParticipantCount} peserta)
          </CardContent>
        </Card>
      </div>

      {/* One-sample t-test & Shapiro-Wilk */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border border-border/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Uji Hipotesis: One-Sample t-test (KKTP 80, satu arah, α = 0,05)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>
              n = <strong>{data.tTest.n}</strong> | Rata-rata posttest ={" "}
              <strong>{data.tTest.mean ?? "-"}</strong> | s ={" "}
              <strong>{data.tTest.stdDev ?? "-"}</strong>
            </p>
            <p>
              t = <strong>{data.tTest.tStat ?? "-"}</strong> | df ={" "}
              <strong>{data.tTest.df ?? "-"}</strong> | p (satu arah) ={" "}
              <strong>{data.tTest.pOneTailed ?? "-"}</strong>
            </p>
            <p className="pt-1 font-semibold text-primary">
              Kesimpulan: {data.tTest.label}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Uji Normalitas Shapiro-Wilk (Informasi Tambahan)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>
              Statistik W = <strong>{data.shapiroWilk.w ?? "-"}</strong> |
              p-value = <strong>{data.shapiroWilk.pValue ?? "-"}</strong>
            </p>
            <p className="pt-1 font-semibold text-foreground">
              Status: {data.shapiroWilk.label}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Rekap Per Siswa (Pretest, Posttest, N-Gain) */}
      <Card className="border border-border/80">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base font-semibold">
                Rekap Hasil Belajar &amp; N-Gain per Siswa
              </CardTitle>
              <CardDescription>
                Nilai tes = benar/20 × 100. Pre = 100 ditandai tidak dapat
                dihitung.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={exportPerStudent}
              className="gap-1.5"
            >
              <Download className="size-4" />
              <span>Ekspor CSV Siswa</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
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
                    className="text-center text-muted-foreground"
                  >
                    Belum ada data siswa.
                  </TableCell>
                </TableRow>
              ) : (
                data.studentRows.map((row) => (
                  <TableRow key={`${row.classCode}-${row.code}`}>
                    <TableCell className="font-mono">{row.classCode}</TableCell>
                    <TableCell className="font-mono font-semibold">
                      {row.code}
                    </TableCell>
                    <TableCell>{row.pretest ?? "-"}</TableCell>
                    <TableCell>{row.posttest ?? "-"}</TableCell>
                    <TableCell>{row.nGain ?? "-"}</TableCell>
                    <TableCell>{row.nGainCategory}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Analisis Butir Tryout */}
      <Card className="border border-border/80">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base font-semibold">
                Analisis Butir Soal Tryout ({data.itemAnalysis.length} Butir)
              </CardTitle>
              <CardDescription>
                Validitas (point-biserial), Tingkat Kesukaran (P), Daya Pembeda
                (D, 27%), dan Efektivitas Pengecoh (≥ 5%).
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={exportPerItem}
              className="gap-1.5"
            >
              <Download className="size-4" />
              <span>Ekspor CSV Butir</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No</TableHead>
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
                    className="text-center text-muted-foreground"
                  >
                    Belum ada soal tryout di database.
                  </TableCell>
                </TableRow>
              ) : (
                data.itemAnalysis.map((item) => (
                  <TableRow key={item.number}>
                    <TableCell className="font-mono">{item.number}</TableCell>
                    <TableCell>
                      {item.indicator} ({item.level})
                    </TableCell>
                    <TableCell>{item.validity.r ?? "-"}</TableCell>
                    <TableCell>{item.validity.label}</TableCell>
                    <TableCell>
                      {item.difficulty.p ?? "-"} ({item.difficulty.category})
                    </TableCell>
                    <TableCell>
                      {item.discrimination.d ?? "-"} (
                      {item.discrimination.category})
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
