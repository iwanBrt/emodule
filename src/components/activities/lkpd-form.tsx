"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
      toast.success("Jawaban LKPD tersimpan.");
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Identitas Kelompok */}
      <section className="space-y-4 border-b border-border pb-8">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Identitas Kelompok
          </h2>
          <span className="text-xs text-muted-foreground">
            Kelas: <strong className="text-foreground">{classNameLabel}</strong>
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="lkpd-group">Nama Kelompok</Label>
            <Input
              id="lkpd-group"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Contoh: Kelompok 1"
              className="h-10 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lkpd-members">Anggota Kelompok (Kode Siswa)</Label>
            <Input
              id="lkpd-members"
              value={members}
              onChange={(e) => setMembers(e.target.value)}
              placeholder="Contoh: SISWA-01, SISWA-02"
              className="h-10 text-base"
            />
          </div>
        </div>
      </section>

      {lkpdNo === 2 ? (
        <>
          {/* A. Tujuan & B. Orientasi Masalah */}
          <section className="space-y-4 border-b border-border pb-8">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">
                A. Tujuan Pembelajaran
              </h2>
              <p className="text-base leading-7 text-muted-foreground">
                Melalui kegiatan pemecahan masalah, peserta didik mampu
                menghitung tetapan kesetimbangan berdasarkan konsentrasi (K
                <sub>c</sub>) dan tekanan (K<sub>p</sub>) dari data yang
                diberikan.
              </p>
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">
                B. Orientasi Masalah
              </h2>
              <p className="text-base leading-7 text-muted-foreground">
                Dalam suatu reaksi kesetimbangan, konsentrasi zat-zat yang
                terlibat dapat digunakan untuk menentukan nilai tetapan
                kesetimbangan. Untuk reaksi gas, tekanan parsial juga dapat
                digunakan.{" "}
                <strong className="text-foreground">
                  Bagaimana cara menentukan nilai K<sub>c</sub> dan K
                  <sub>p</sub> berdasarkan data yang tersedia?
                </strong>
              </p>
            </div>
          </section>

          {/* C. Permasalahan 1 */}
          <section className="space-y-4 border-b border-border pb-8">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">
                C. Kegiatan Penyelidikan — Permasalahan 1 (Menghitung K
                <sub>c</sub>)
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Reaksi: <strong className="font-mono text-foreground">H₂(g) + I₂(g) ⇌ 2HI(g)</strong>.
                Konsentrasi setimbang: [H₂] = 0,2 M; [I₂] = 0,2 M; [HI] = 0,8 M.
              </p>
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="p1-q1">
                  1. Tuliskan persamaan tetapan kesetimbangan Kc untuk reaksi tersebut.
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
                  placeholder="Hasil perhitungan Kc"
                  className="h-10 text-base"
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
            </div>
          </section>

          {/* Permasalahan 2 */}
          <section className="space-y-4 border-b border-border pb-8">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">
                Permasalahan 2 (Menghitung K<sub>p</sub>)
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Reaksi: <strong className="font-mono text-foreground">N₂(g) + 3H₂(g) ⇌ 2NH₃(g)</strong>.
                Tekanan parsial setimbang: P N₂ = 2 atm; P H₂ = 3 atm; P NH₃ = 4 atm.
              </p>
            </div>
            <div className="space-y-4">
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
                  placeholder="Hasil perhitungan Kp"
                  className="h-10 text-base"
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
                  placeholder="Perhitungan dan nilai Δn"
                  className="h-10 text-base"
                />
              </div>
            </div>
          </section>

          {/* D, E, F */}
          <section className="space-y-4 border-b border-border pb-8">
            <h2 className="text-base font-semibold text-foreground">
              D. Analisis, E. Kesimpulan, &amp; F. Refleksi
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="analisis-kc">Penyelesaian sistematis Kc</Label>
              <Textarea
                id="analisis-kc"
                rows={3}
                value={fields.analisis_kc ?? ""}
                onChange={(e) => updateField("analisis_kc", e.target.value)}
                className="text-base"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="analisis-kp">Penyelesaian sistematis Kp</Label>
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
                Kesimpulan perbedaan Kc dan Kp berdasarkan kegiatan
              </Label>
              <Textarea
                id="kesimpulan"
                rows={3}
                value={fields.kesimpulan ?? ""}
                onChange={(e) => updateField("kesimpulan", e.target.value)}
                className="text-base"
              />
            </div>
            <div className="space-y-3 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="ref-1">
                  Refleksi 1: Apakah kamu dapat membedakan Kc dan Kp?
                </Label>
                <Input
                  id="ref-1"
                  value={fields.ref_1 ?? ""}
                  onChange={(e) => updateField("ref_1", e.target.value)}
                  className="h-10 text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ref-2">
                  Refleksi 2: Bagian perhitungan mana yang masih sulit dipahami?
                </Label>
                <Input
                  id="ref-2"
                  value={fields.ref_2 ?? ""}
                  onChange={(e) => updateField("ref_2", e.target.value)}
                  className="h-10 text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ref-3">
                  Refleksi 3: Apakah fitur Tanya AI membantu menjelaskan langkah perhitungan?
                </Label>
                <Input
                  id="ref-3"
                  value={fields.ref_3 ?? ""}
                  onChange={(e) => updateField("ref_3", e.target.value)}
                  className="h-10 text-base"
                />
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="space-y-3 border-b border-border pb-8">
          <p className="border-l-2 border-amber-500 pl-3.5 text-sm leading-relaxed text-muted-foreground">
            <strong className="text-foreground">
              TODO-KONTEN: Isi LKPD {lkpdNo} belum tersedia di proposal.
            </strong>{" "}
            Proposal saat ini baru memuat isi lengkap untuk LKPD 2 (Kc &amp;
            Kp). Kegiatan LKPD {lkpdNo} akan ditambahkan setelah disusun
            peneliti dan diverifikasi ahli materi.
          </p>
          <div className="space-y-1.5 pt-2">
            <Label htmlFor="lkpd-catatan">Catatan diskusi kelompok (opsional)</Label>
            <Textarea
              id="lkpd-catatan"
              rows={4}
              value={fields.catatan ?? ""}
              onChange={(e) => updateField("catatan", e.target.value)}
              className="text-base"
            />
          </div>
        </section>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-muted-foreground">
          {lastSaved
            ? `Terakhir tersimpan: ${new Date(lastSaved).toLocaleString("id-ID")}`
            : "Belum disimpan ke server."}
        </span>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-10 px-5 text-sm font-medium"
        >
          {isPending ? "Menyimpan..." : "Simpan Jawaban LKPD"}
        </Button>
      </div>
    </form>
  );
}
