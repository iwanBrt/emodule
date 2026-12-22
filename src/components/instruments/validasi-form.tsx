"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveValidationAction } from "@/lib/instruments/actions";
import {
  VALIDASI_MATERI_ITEMS,
  VALIDASI_MEDIA_ITEMS,
} from "@/lib/instruments/items";

const SCALE_VALUES = [
  { value: 4, title: "Sangat Baik" },
  { value: 3, title: "Baik" },
  { value: 2, title: "Kurang Baik" },
  { value: 1, title: "Tidak Baik" },
] as const;

interface ValidasiFormProps {
  type: "materi" | "media";
  readOnlyPreview?: boolean;
  initialScores: Record<number, number>;
  initialSummary: {
    validatorName: string;
    validatorNip: string;
    validatedAt: string;
    comment: string;
    verdict: "tanpa_revisi" | "revisi" | "belum_layak";
  };
}

export function ValidasiForm({
  type,
  readOnlyPreview = false,
  initialScores,
  initialSummary,
}: ValidasiFormProps) {
  const items =
    type === "materi" ? VALIDASI_MATERI_ITEMS : VALIDASI_MEDIA_ITEMS;
  const maxScore = items.length * 4;

  const [scores, setScores] = useState<Record<number, number>>(initialScores);
  const [validatorName, setValidatorName] = useState(
    initialSummary.validatorName
  );
  const [validatorNip, setValidatorNip] = useState(initialSummary.validatorNip);
  const [validatedAt, setValidatedAt] = useState(initialSummary.validatedAt);
  const [comment, setComment] = useState(initialSummary.comment);
  const [verdict, setVerdict] = useState<
    "tanpa_revisi" | "revisi" | "belum_layak"
  >(initialSummary.verdict);
  const [isPending, startTransition] = useTransition();

  const totalScore = Object.values(scores).reduce((acc, v) => acc + v, 0);
  const pct =
    maxScore > 0 ? ((totalScore / maxScore) * 100).toFixed(2) : "0.00";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnlyPreview) {
      toast.info("Mode pratinjau admin tidak menyimpan lembar validasi.");
      return;
    }

    startTransition(async () => {
      const res = await saveValidationAction({
        type,
        scores,
        validatorName,
        validatorNip,
        validatedAt,
        comment,
        verdict,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan lembar validasi.");
        return;
      }
      toast.success("Lembar validasi berhasil disimpan.");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <p className="border-l-2 border-amber-500 pl-3.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
        <strong className="text-foreground">TODO-KONTEN:</strong> Sebelum
        validasi resmi, pastikan redaksi butir pada{" "}
        <code className="font-mono text-xs">src/lib/instruments/items.ts</code>{" "}
        disalin persis dari Lampiran 5–6 proposal.
      </p>

      {/* Identitas Validator */}
      <section className="space-y-4 border-b border-border pb-6">
        <h2 className="text-base font-semibold text-foreground">
          Identitas Validator ({type === "materi" ? "Ahli Materi" : "Ahli Media"})
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="val-name">Nama Lengkap &amp; Gelar</Label>
            <Input
              id="val-name"
              value={validatorName}
              onChange={(e) => setValidatorName(e.target.value)}
              placeholder="Nama validator"
              required
              className="h-10 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="val-nip">NIP / NIDN</Label>
            <Input
              id="val-nip"
              value={validatorNip}
              onChange={(e) => setValidatorNip(e.target.value)}
              placeholder="NIP / NIDN"
              className="h-10 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="val-date">Tanggal Validasi</Label>
            <Input
              id="val-date"
              type="date"
              value={validatedAt}
              onChange={(e) => setValidatedAt(e.target.value)}
              className="h-10 text-base"
            />
          </div>
        </div>
      </section>

      {/* Daftar Butir */}
      <section className="space-y-2">
        <p className="text-xs text-muted-foreground">
          Skala penilaian: <strong>4</strong> = Sangat Baik ·{" "}
          <strong>3</strong> = Baik · <strong>2</strong> = Kurang Baik ·{" "}
          <strong>1</strong> = Tidak Baik.
        </p>

        <div className="divide-y divide-border border-y border-border">
          {items.map((item) => (
            <div
              key={item.no}
              className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center sm:gap-6"
            >
              <div className="space-y-0.5">
                <p className="text-xs text-muted-foreground">{item.aspect}</p>
                <p className="text-sm leading-relaxed text-foreground sm:text-base">
                  <span className="mr-2 font-mono text-xs text-muted-foreground">
                    {item.no}.
                  </span>
                  {item.statement}
                </p>
              </div>

              <div className="flex shrink-0 gap-1.5">
                {SCALE_VALUES.map((opt) => {
                  const active = scores[item.no] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      title={opt.title}
                      onClick={() =>
                        setScores((prev) => ({ ...prev, [item.no]: opt.value }))
                      }
                      className={`h-9 w-10 rounded-md border font-mono text-xs font-medium transition-colors ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:bg-muted"
                      }`}
                    >
                      {opt.value}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kesimpulan & Komentar */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Kesimpulan &amp; Komentar
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            Skor sementara: {totalScore}/{maxScore} ({pct}%)
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {(
            [
              { value: "tanpa_revisi", label: "Layak tanpa revisi" },
              { value: "revisi", label: "Layak dengan revisi" },
              { value: "belum_layak", label: "Belum layak" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setVerdict(opt.value)}
              className={`h-10 rounded-md border px-3 text-sm font-medium transition-colors ${
                verdict === opt.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="val-comment">Catatan &amp; Saran Perbaikan</Label>
          <Textarea
            id="val-comment"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tuliskan catatan, koreksi konsep/media, atau saran revisi..."
            className="text-base"
          />
        </div>
      </section>

      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-muted-foreground">
          Terisi {Object.keys(scores).length} dari {items.length} butir
        </span>
        <Button
          type="submit"
          size="lg"
          disabled={isPending || readOnlyPreview}
          className="h-10 px-5 text-sm font-medium"
        >
          {isPending
            ? "Menyimpan..."
            : readOnlyPreview
              ? "Mode Pratinjau Admin"
              : "Simpan Lembar Validasi"}
        </Button>
      </div>
    </form>
  );
}
