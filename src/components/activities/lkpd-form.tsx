"use client";

import { useState, useTransition } from "react";
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  FlaskConical,
  Save,
  Sparkles,
  Users,
} from "lucide-react";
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

const sectionCardClass =
  "space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6";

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
    <form onSubmit={handleSave} className="space-y-6">
      {/* Identitas Kelompok */}
      <section className={sectionCardClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
              <Users className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-foreground">
                Identitas Kelompok
              </h2>
              <p className="text-xs text-muted-foreground">
                Jawaban tersimpan ke akun tanpa nama pribadi
              </p>
            </div>
          </div>
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
            Kelas: {classNameLabel}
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
              className="h-11 rounded-xl text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lkpd-members">Anggota Kelompok (Kode Siswa)</Label>
            <Input
              id="lkpd-members"
              value={members}
              onChange={(e) => setMembers(e.target.value)}
              placeholder="Contoh: SISWA-01, SISWA-02"
              className="h-11 rounded-xl text-base"
            />
          </div>
        </div>
      </section>

      {lkpdNo === 2 ? (
        <>
          {/* A. Tujuan & B. Orientasi Masalah */}
          <section className={sectionCardClass}>
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
                <BookOpenCheck className="size-4" />
              </span>
              <h2 className="text-base font-bold text-foreground">
                Tujuan &amp; Orientasi Masalah (PBL)
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 rounded-xl border border-border/80 bg-background/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  A. Tujuan Pembelajaran
                </p>
                <p className="text-sm leading-relaxed text-foreground/90">
                  Melalui kegiatan pemecahan masalah, peserta didik mampu
                  menghitung tetapan kesetimbangan berdasarkan konsentrasi (K
                  <sub>c</sub>) dan tekanan (K<sub>p</sub>) dari data yang
                  diberikan.
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border border-primary/25 bg-accent/45 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  B. Orientasi Masalah
                </p>
                <p className="text-sm leading-relaxed text-foreground/90">
                  Konsentrasi maupun tekanan parsial gas pada keadaan setimbang
                  dapat digunakan untuk menentukan nilai K.{" "}
                  <strong className="text-foreground">
                    Bagaimana cara menentukan nilai K<sub>c</sub> dan K
                    <sub>p</sub> berdasarkan data yang tersedia?
                  </strong>
                </p>
              </div>
            </div>
          </section>

          {/* C. Permasalahan 1 */}
          <section className={sectionCardClass}>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <FlaskConical className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    C. Kegiatan Penyelidikan · Kasus 1
                  </p>
                  <h2 className="text-base font-bold text-foreground">
                    Permasalahan 1 — Menghitung K<sub>c</sub>
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-accent/50 px-4 py-3 text-sm">
                <span className="font-mono font-bold text-primary">
                  H₂(g) + I₂(g) ⇌ 2HI(g)
                </span>
                <span className="font-mono text-xs text-foreground/85 sm:text-sm">
                  [H₂] = 0,2 M · [I₂] = 0,2 M · [HI] = 0,8 M
                </span>
              </div>
            </div>

            <div className="space-y-4">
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
                  placeholder="Kc = ..."
                  className="rounded-xl text-base"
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
                  placeholder="Substitusikan nilai [HI], [H₂], dan [I₂]..."
                  className="rounded-xl text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p1-q3">3. Hitung nilai Kc.</Label>
                <Input
                  id="p1-q3"
                  value={fields.p1_q3 ?? ""}
                  onChange={(e) => updateField("p1_q3", e.target.value)}
                  placeholder="Hasil perhitungan Kc"
                  className="h-11 rounded-xl text-base"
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
                  placeholder="Apa artinya nilai Kc tersebut terhadap jumlah produk dan pereaksi?"
                  className="rounded-xl text-base"
                />
              </div>
            </div>
          </section>

          {/* Permasalahan 2 */}
          <section className={sectionCardClass}>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <FlaskConical className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    C. Kegiatan Penyelidikan · Kasus 2
                  </p>
                  <h2 className="text-base font-bold text-foreground">
                    Permasalahan 2 — Menghitung K<sub>p</sub>
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-accent/50 px-4 py-3 text-sm">
                <span className="font-mono font-bold text-primary">
                  N₂(g) + 3H₂(g) ⇌ 2NH₃(g)
                </span>
                <span className="font-mono text-xs text-foreground/85 sm:text-sm">
                  P(N₂) = 2 atm · P(H₂) = 3 atm · P(NH₃) = 4 atm
                </span>
              </div>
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
                  placeholder="Kp = ..."
                  className="rounded-xl text-base"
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
                  placeholder="Substitusikan nilai P(NH₃), P(N₂), dan P(H₂)..."
                  className="rounded-xl text-base"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="p2-q3">3. Hitung nilai Kp.</Label>
                  <Input
                    id="p2-q3"
                    value={fields.p2_q3 ?? ""}
                    onChange={(e) => updateField("p2_q3", e.target.value)}
                    placeholder="Hasil perhitungan Kp"
                    className="h-11 rounded-xl text-base"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p2-q4">
                    4. Tentukan perubahan jumlah mol gas (Δn).
                  </Label>
                  <Input
                    id="p2-q4"
                    value={fields.p2_q4 ?? ""}
                    onChange={(e) => updateField("p2_q4", e.target.value)}
                    placeholder="Perhitungan dan nilai Δn"
                    className="h-11 rounded-xl text-base"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* D, E, F */}
          <section className={sectionCardClass}>
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
                <Sparkles className="size-4" />
              </span>
              <h2 className="text-base font-bold text-foreground">
                D. Analisis, E. Kesimpulan &amp; F. Refleksi Kelompok
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="analisis-kc">Penyelesaian sistematis Kc</Label>
                <Textarea
                  id="analisis-kc"
                  rows={3}
                  value={fields.analisis_kc ?? ""}
                  onChange={(e) => updateField("analisis_kc", e.target.value)}
                  className="rounded-xl text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="analisis-kp">Penyelesaian sistematis Kp</Label>
                <Textarea
                  id="analisis-kp"
                  rows={3}
                  value={fields.analisis_kp ?? ""}
                  onChange={(e) => updateField("analisis_kp", e.target.value)}
                  className="rounded-xl text-base"
                />
              </div>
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
                className="rounded-xl text-base"
              />
            </div>

            <div className="space-y-3 rounded-xl border border-border/80 bg-background/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Refleksi Singkat Kelompok
              </p>
              <div className="space-y-1.5">
                <Label htmlFor="ref-1">
                  1. Apakah kamu dapat membedakan Kc dan Kp?
                </Label>
                <Input
                  id="ref-1"
                  value={fields.ref_1 ?? ""}
                  onChange={(e) => updateField("ref_1", e.target.value)}
                  className="h-11 rounded-xl text-base"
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
                  className="h-11 rounded-xl text-base"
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
                  className="h-11 rounded-xl text-base"
                />
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className={sectionCardClass}>
          <div className="flex items-start gap-3 rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <p>
              <strong>
                TODO-KONTEN: Isi LKPD {lkpdNo} belum tersedia di proposal.
              </strong>{" "}
              Proposal saat ini baru memuat isi lengkap untuk LKPD 2 (Kc &amp;
              Kp). Kegiatan LKPD {lkpdNo} akan ditambahkan setelah disusun
              peneliti dan diverifikasi ahli materi.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lkpd-catatan">
              Catatan diskusi kelompok (opsional)
            </Label>
            <Textarea
              id="lkpd-catatan"
              rows={4}
              value={fields.catatan ?? ""}
              onChange={(e) => updateField("catatan", e.target.value)}
              placeholder="Catat hasil diskusi sementara kelompokmu di sini..."
              className="rounded-xl text-base"
            />
          </div>
        </section>
      )}

      {/* Bilah simpan lengket */}
      <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-border bg-background/90 p-4 shadow-xl shadow-primary/10 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {lastSaved ? (
            <>
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              <span>
                Terakhir tersimpan:{" "}
                <strong className="text-foreground">
                  {new Date(lastSaved).toLocaleString("id-ID")}
                </strong>
              </span>
            </>
          ) : (
            <>
              <Clock className="size-4 shrink-0" />
              <span>Belum disimpan ke server.</span>
            </>
          )}
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-11 gap-2 rounded-xl px-6 text-sm font-semibold shadow-md shadow-primary/25"
        >
          <Save className="size-4" />
          {isPending ? "Menyimpan..." : "Simpan Jawaban LKPD"}
        </Button>
      </div>
    </form>
  );
}
