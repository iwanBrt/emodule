"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveSurveyAction } from "@/lib/instruments/actions";
import { ANGKET_SISWA_ITEMS } from "@/lib/instruments/items";

const LIKERT_OPTIONS = [
  { value: 4, short: "SS", desc: "Sangat Setuju" },
  { value: 3, short: "S", desc: "Setuju" },
  { value: 2, short: "TS", desc: "Tidak Setuju" },
  { value: 1, short: "STS", desc: "Sangat Tidak Setuju" },
] as const;

interface AngketFormProps {
  initialScores: Record<number, number>;
  initialComments: {
    helpful: string;
    difficulty: string;
    suggestion: string;
  };
}

export function AngketForm({
  initialScores,
  initialComments,
}: AngketFormProps) {
  const [scores, setScores] = useState<Record<number, number>>(initialScores);
  const [helpful, setHelpful] = useState(initialComments.helpful);
  const [difficulty, setDifficulty] = useState(initialComments.difficulty);
  const [suggestion, setSuggestion] = useState(initialComments.suggestion);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const answeredCount = Object.keys(scores).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSurveyAction({
        scores,
        helpful,
        difficulty,
        suggestion,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan angket.");
        return;
      }
      setSaved(true);
      toast.success("Respons angket berhasil disimpan.");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-2">
        <p className="border-l-2 border-amber-500 pl-3.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <strong className="text-foreground">TODO-KONTEN:</strong> Sebelum uji
          lapangan, salin redaksi persis Lampiran 8 proposal ke{" "}
          <code className="font-mono text-xs">src/lib/instruments/items.ts</code>.
        </p>
        <p className="text-xs text-muted-foreground">
          Keterangan skala: <strong>SS</strong> = Sangat Setuju (4) ·{" "}
          <strong>S</strong> = Setuju (3) · <strong>TS</strong> = Tidak Setuju
          (2) · <strong>STS</strong> = Sangat Tidak Setuju (1).
        </p>
      </div>

      <div className="divide-y divide-border border-y border-border">
        {ANGKET_SISWA_ITEMS.map((item) => (
          <div
            key={item.no}
            className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center sm:gap-6"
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
              {LIKERT_OPTIONS.map((opt) => {
                const selected = scores[item.no] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.desc}
                    onClick={() =>
                      setScores((prev) => ({ ...prev, [item.no]: opt.value }))
                    }
                    className={`h-9 min-w-[44px] rounded-md border px-2.5 text-xs font-medium transition-colors ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {opt.short}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-foreground">
          Pertanyaan Isian Terbuka
        </h2>
        <div className="space-y-1.5">
          <Label htmlFor="angket-helpful">
            1. Bagian e-modul mana yang paling membantu kamu belajar?
          </Label>
          <Textarea
            id="angket-helpful"
            rows={2}
            value={helpful}
            onChange={(e) => setHelpful(e.target.value)}
            className="text-base"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="angket-difficulty">
            2. Kesulitan apa yang kamu alami saat menggunakan e-modul?
          </Label>
          <Textarea
            id="angket-difficulty"
            rows={2}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="text-base"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="angket-suggestion">
            3. Saran perbaikan untuk e-modul ini:
          </Label>
          <Textarea
            id="angket-suggestion"
            rows={2}
            value={suggestion}
            onChange={(e) => setSuggestion(e.target.value)}
            className="text-base"
          />
        </div>
      </section>

      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-muted-foreground">
          Terisi {answeredCount} dari 18 pernyataan
          {saved ? " · Tersimpan" : ""}
        </span>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-10 px-5 text-sm font-medium"
        >
          {isPending ? "Menyimpan..." : "Kirim Angket Respons"}
        </Button>
      </div>
    </form>
  );
}
