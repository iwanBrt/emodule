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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveSurveyAction } from "@/lib/instruments/actions";
import { ANGKET_SISWA_ITEMS } from "@/lib/instruments/items";

const LIKERT_OPTIONS = [
  { value: 4, label: "SS (4)", desc: "Sangat Setuju" },
  { value: 3, label: "S (3)", desc: "Setuju" },
  { value: 2, label: "TS (2)", desc: "Tidak Setuju" },
  { value: 1, label: "STS (1)", desc: "Sangat Tidak Setuju" },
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
      toast.success("Terima kasih! Respons angket Anda berhasil disimpan.");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/70 bg-amber-50 p-3.5 text-sm text-amber-950">
        <Info className="mt-0.5 size-4 shrink-0 text-amber-700" />
        <p className="leading-relaxed">
          <strong>TODO-KONTEN:</strong> Pernyataan di bawah ini merujuk
          ringkasan Lampiran C spec. Sebelum uji coba lapangan, salin redaksi
          persis Lampiran 8 proposal ke{" "}
          <code className="font-mono text-xs">src/lib/instruments/items.ts</code>.
        </p>
      </div>

      <div className="space-y-3">
        {ANGKET_SISWA_ITEMS.map((item) => (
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
                {LIKERT_OPTIONS.map((opt) => {
                  const selected = scores[item.no] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setScores((prev) => ({ ...prev, [item.no]: opt.value }))
                      }
                      className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <p className="text-sm font-bold">{opt.label}</p>
                      <p className="text-[11px] opacity-85">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border border-border/80">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Pertanyaan Isian Terbuka
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="size-4 text-primary" />
          <span>
            Terisi {answeredCount} dari 18 pernyataan
            {saved ? " • Tersimpan" : ""}
          </span>
        </p>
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
              <span>Kirim Angket Respons</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
