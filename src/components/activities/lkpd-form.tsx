"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Info, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveLkpdAction } from "@/lib/activities/actions";

interface LkpdFormProps {
  lkpdNo: 1 | 2 | 3;
  classNameLabel: string;
  initialGroupName: string;
  initialMembers: string;
  initialData: Record<string, string>;
  initialUpdatedAt: string | null;
}

export function LkpdForm({
  lkpdNo,
  classNameLabel,
  initialGroupName,
  initialMembers,
  initialData,
  initialUpdatedAt,
}: LkpdFormProps) {
  const [groupName, setGroupName] = useState(initialGroupName);
  const [members, setMembers] = useState(initialMembers);
  const [fields, setFields] = useState<Record<string, string>>(initialData);
  const [lastSaved, setLastSaved] = useState<string | null>(initialUpdatedAt);
  const [isPending, startTransition] = useTransition();

  const updateField = (key: string, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveLkpdAction({
        lkpdNo,
        groupName,
        members,
        data: fields,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan jawaban LKPD.");
        return;
      }
      setLastSaved(res.savedAt ?? new Date().toISOString());
      toast.success("Jawaban LKPD tersimpan. Data tetap aman saat halaman dimuat ulang.");
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Identitas Kelompok */}
      <Card className="border border-border/80">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Identitas Kelompok
          </CardTitle>
          <CardDescription>
            Kelas: <strong className="text-foreground">{classNameLabel}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="lkpd-group">Nama Kelompok</Label>
            <Input
              id="lkpd-group"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Contoh: Kelompok 1"
              className="h-11 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lkpd-members">Anggota Kelompok (Kode Siswa)</Label>
            <Input
              id="lkpd-members"
              value={members}
              onChange={(e) => setMembers(e.target.value)}
              placeholder="Contoh: SISWA-01, SISWA-02, SISWA-03"
              className="h-11 text-base"
            />
          </div>
        </CardContent>
      </Card>

      {lkpdNo === 2 ? (
        <>
          {/* A. Tujuan & B. Orientasi Masalah */}
          <Card className="border border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-primary">
                A. Tujuan Pembelajaran
              </CardTitle>
              <CardDescription className="text-base leading-relaxed text-foreground">
                Melalui kegiatan pemecahan masalah, peserta didik mampu
                menghitung tetapan kesetimbangan berdasarkan konsentrasi (K
                <sub>c</sub>) dan tekanan (K<sub>p</sub>) dari data yang
                diberikan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 border-t border-primary/15 pt-4">
              <p className="text-sm font-semibold text-primary">
                B. Orientasi Masalah
              </p>
              <p className="text-base leading-relaxed text-foreground/95">
                Dalam suatu reaksi kesetimbangan, konsentrasi zat-zat yang
                terlibat dapat digunakan untuk menentukan nilai tetapan
                kesetimbangan. Untuk reaksi gas, tekanan parsial juga dapat
                digunakan dalam menentukan tetapan kesetimbangan.
              </p>
              <p className="text-base font-medium text-foreground">
                Bagaimana cara menentukan nilai K<sub>c</sub> dan K<sub>p</sub>{" "}
                berdasarkan data yang tersedia?
              </p>
            </CardContent>
          </Card>

          {/* C. Kegiatan Penyelidikan — Permasalahan 1 */}
          <Card className="border border-border/80">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                C. Kegiatan Penyelidikan — Permasalahan 1: Menghitung K
                <sub>c</sub>
              </CardTitle>
              <CardDescription className="text-base leading-relaxed text-foreground/90">
                Diketahui reaksi kesetimbangan:{" "}
                <strong className="font-mono">
                  H₂(g) + I₂(g) ⇌ 2HI(g)
                </strong>
                . Pada keadaan setimbang diperoleh data konsentrasi: [H₂] = 0,2
                M; [I₂] = 0,2 M; [HI] = 0,8 M.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="p1-q1">
                  1. Tuliskan persamaan tetapan kesetimbangan Kc untuk reaksi
                  tersebut.
                </Label>
                <Textarea
                  id="p1-q1"
                  rows={2}
                  value={fields.p1_q1 ?? ""}
                  onChange={(e) => updateField("p1_q1", e.target.value)}
                  className="text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p1-q2">
                  2. Masukkan data konsentrasi ke dalam persamaan.
                </Label>
                <Textarea
                  id="p1-q2"
                  rows={2}
                  value={fields.p1_q2 ?? ""}
                  onChange={(e) => updateField("p1_q2", e.target.value)}
                  className="text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p1-q3">3. Hitung nilai Kc.</Label>
                <Input
                  id="p1-q3"
                  value={fields.p1_q3 ?? ""}
                  onChange={(e) => updateField("p1_q3", e.target.value)}
                  placeholder="Tuliskan hasil perhitungan Kc"
                  className="h-11 text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p1-q4">
                  4. Jelaskan makna nilai Kc yang diperoleh.
                </Label>
                <Textarea
                  id="p1-q4"
                  rows={2}
                  value={fields.p1_q4 ?? ""}
                  onChange={(e) => updateField("p1_q4", e.target.value)}
                  className="text-base"
                />
              </div>
            </CardContent>
          </Card>

          {/* Permasalahan 2 */}
          <Card className="border border-border/80">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Permasalahan 2: Menghitung K<sub>p</sub>
              </CardTitle>
              <CardDescription className="text-base leading-relaxed text-foreground/90">
                Diketahui reaksi kesetimbangan:{" "}
                <strong className="font-mono">
                  N₂(g) + 3H₂(g) ⇌ 2NH₃(g)
                </strong>
                . Tekanan parsial pada keadaan setimbang: P N₂ = 2 atm; P H₂ = 3
                atm; P NH₃ = 4 atm.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="p2-q1">
                  1. Tuliskan persamaan tetapan kesetimbangan Kp.
                </Label>
                <Textarea
                  id="p2-q1"
                  rows={2}
                  value={fields.p2_q1 ?? ""}
                  onChange={(e) => updateField("p2_q1", e.target.value)}
                  className="text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p2-q2">
                  2. Masukkan data tekanan parsial ke dalam persamaan.
                </Label>
                <Textarea
                  id="p2-q2"
                  rows={2}
                  value={fields.p2_q2 ?? ""}
                  onChange={(e) => updateField("p2_q2", e.target.value)}
                  className="text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p2-q3">3. Hitung nilai Kp.</Label>
                <Input
                  id="p2-q3"
                  value={fields.p2_q3 ?? ""}
                  onChange={(e) => updateField("p2_q3", e.target.value)}
                  placeholder="Tuliskan hasil perhitungan Kp"
                  className="h-11 text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p2-q4">
                  4. Tentukan perubahan jumlah mol gas (Δn) pada reaksi tersebut.
                </Label>
                <Input
                  id="p2-q4"
                  value={fields.p2_q4 ?? ""}
                  onChange={(e) => updateField("p2_q4", e.target.value)}
                  placeholder="Tuliskan perhitungan dan nilai Δn"
                  className="h-11 text-base"
                />
              </div>
            </CardContent>
          </Card>

          {/* D. Analisis & Penyajian Hasil, E. Kesimpulan, F. Refleksi */}
          <Card className="border border-border/80">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                D. Analisis &amp; Penyajian Hasil, E. Kesimpulan, F. Refleksi
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="analisis-kc">
                  Penyelesaian sistematis Kc:
                </Label>
                <Textarea
                  id="analisis-kc"
                  rows={3}
                  value={fields.analisis_kc ?? ""}
                  onChange={(e) => updateField("analisis_kc", e.target.value)}
                  className="text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="analisis-kp">
                  Penyelesaian sistematis Kp:
                </Label>
                <Textarea
                  id="analisis-kp"
                  rows={3}
                  value={fields.analisis_kp ?? ""}
                  onChange={(e) => updateField("analisis_kp", e.target.value)}
                  className="text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="kesimpulan">
                  E. Kesimpulan: Jelaskan perbedaan tetapan kesetimbangan Kc dan
                  Kp berdasarkan kegiatan yang telah dilakukan.
                </Label>
                <Textarea
                  id="kesimpulan"
                  rows={3}
                  value={fields.kesimpulan ?? ""}
                  onChange={(e) => updateField("kesimpulan", e.target.value)}
                  className="text-base"
                />
              </div>
              <div className="space-y-3 border-t border-border pt-4">
                <p className="text-sm font-semibold text-foreground">
                  F. Refleksi LKPD
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor="ref-1">
                    1. Apakah kamu dapat membedakan Kc dan Kp?
                  </Label>
                  <Input
                    id="ref-1"
                    value={fields.ref_1 ?? ""}
                    onChange={(e) => updateField("ref_1", e.target.value)}
                    className="h-11 text-base"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ref-2">
                    2. Bagian perhitungan mana yang masih sulit dipahami?
                  </Label>
                  <Input
                    id="ref-2"
                    value={fields.ref_2 ?? ""}
                    onChange={(e) => updateField("ref_2", e.target.value)}
                    className="h-11 text-base"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ref-3">
                    3. Apakah fitur Tanya AI membantu menjelaskan langkah
                    perhitungan?
                  </Label>
                  <Input
                    id="ref-3"
                    value={fields.ref_3 ?? ""}
                    onChange={(e) => updateField("ref_3", e.target.value)}
                    className="h-11 text-base"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="border border-amber-300/70 bg-amber-50">
          <CardContent className="flex items-start gap-3 pt-4 text-sm text-amber-950">
            <Info className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div className="space-y-1.5">
              <p className="font-semibold">
                TODO-KONTEN: Isi LKPD {lkpdNo} belum tersedia di dokumen proposal
              </p>
              <p className="leading-relaxed">
                Sesuai spesifikasi, proposal baru menyediakan isi lengkap untuk{" "}
                <strong>LKPD 2 (Kc dan Kp)</strong>. Konten kegiatan LKPD{" "}
                {lkpdNo} akan dimasukkan setelah disusun peneliti dan
                diverifikasi ahli materi. Catatan diskusi kelompok sementara
                tetap dapat disimpan di kolom bawah.
              </p>
              <Textarea
                rows={4}
                value={fields.catatan ?? ""}
                onChange={(e) => updateField("catatan", e.target.value)}
                placeholder="Catatan kelompok sementara (opsional)..."
                className="mt-2 bg-white text-base text-foreground"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tombol Simpan */}
      <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
          <CheckCircle2 className="size-4 text-primary" />
          <span>
            {lastSaved
              ? `Terakhir tersimpan: ${new Date(lastSaved).toLocaleString("id-ID")}`
              : "Belum disimpan ke server."}
          </span>
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-11 gap-2 px-5 text-base font-semibold"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="size-4" />
              <span>Simpan Jawaban LKPD</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
