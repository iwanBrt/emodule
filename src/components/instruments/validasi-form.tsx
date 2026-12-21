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
import { saveValidationAction } from "@/lib/instruments/actions";
import {
  VALIDASI_MATERI_ITEMS,
  VALIDASI_MEDIA_ITEMS,
} from "@/lib/instruments/items";

const SCALE_OPTIONS = [
  { value: 4, label: "4 — Sangat Baik" },
  { value: 3, label: "3 — Baik" },
  { value: 2, label: "2 — Kurang Baik" },
  { value: 1, label: "1 — Tidak Baik" },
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
  const [validatedAt, setValidatedAt] = useState(
    initialSummary.validatedAt || new Date().toISOString().slice(0, 10)
  );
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/70 bg-amber-50 p-3.5 text-sm text-amber-950">
        <Info className="mt-0.5 size-4 shrink-0 text-amber-700" />
        <p className="leading-relaxed">
          <strong>TODO-KONTEN:</strong> Sebelum validasi resmi, pastikan redaksi
          butir di{" "}
          <code className="font-mono text-xs">src/lib/instruments/items.ts</code>{" "}
          sudah disalin persis dari Lampiran 5–6 proposal.
        </p>
      </div>

      {/* Identitas Validator */}
      <Card className="border border-border/80">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Identitas Validator ({type === "materi" ? "Ahli Materi" : "Ahli Media"})
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="val-name">Nama Lengkap &amp; Gelar</Label>
            <Input
              id="val-name"
              value={validatorName}
              onChange={(e) => setValidatorName(e.target.value)}
              placeholder="Nama validator"
              required
              className="h-11 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="val-nip">NIP / NIDN</Label>
            <Input
              id="val-nip"
              value={validatorNip}
              onChange={(e) => setValidatorNip(e.target.value)}
              placeholder="NIP / NIDN"
              className="h-11 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="val-date">Tanggal Validasi</Label>
            <Input
              id="val-date"
              type="date"
              value={validatedAt}
              onChange={(e) => setValidatedAt(e.target.value)}
              className="h-11 text-base"
            />
          </div>
        </CardContent>
      </Card>

      {/* Daftar Butir */}
      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item.no} className="border border-border/80">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-semibold uppercase tracking-wide text-primary">
                Butir {item.no} • {item.aspect}
              </CardDescription>
              <CardTitle className="text-base leading-relaxed font-medium">
                {item.statement}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SCALE_OPTIONS.map((opt) => {
                  const active = scores[item.no] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setScores((prev) => ({ ...prev, [item.no]: opt.value }))
                      }
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Kesimpulan & Komentar */}
      <Card className="border border-border/80">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Kesimpulan &amp; Komentar / Saran Revisi
          </CardTitle>
          <CardDescription>
            Skor sementara: {totalScore} / {maxScore} ({pct}%)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
                className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  verdict === opt.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="val-comment">Komentar &amp; Saran Perbaikan</Label>
            <Textarea
              id="val-comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tuliskan catatan, koreksi konsep/media, atau saran revisi..."
              className="text-base"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="size-4 text-primary" />
          <span>
            Terisi {Object.keys(scores).length} dari {items.length} butir
          </span>
        </p>
        <Button
          type="submit"
          size="lg"
          disabled={isPending || readOnlyPreview}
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
              <span>
                {readOnlyPreview
                  ? "Mode Pratinjau Admin"
                  : "Simpan Lembar Validasi"}
              </span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
