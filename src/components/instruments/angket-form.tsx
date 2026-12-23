"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, MessageSquareText, Send } from "lucide-react";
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

const scaleColor: Record<number, string> = {
  4: "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/30",
  3: "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/30",
  2: "border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/30",
  1: "border-destructive bg-destructive text-white shadow-sm shadow-destructive/30",
};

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

  const totalItems = ANGKET_SISWA_ITEMS.length;
  const answeredCount = Object.keys(scores).length;
  const fillPct =
    totalItems > 0 ? Math.round((answeredCount / totalItems) * 100) : 0;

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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
        <p>
          <strong>TODO-KONTEN:</strong> Sebelum uji lapangan, salin redaksi
          persis Lampiran 8 proposal ke{" "}
          <code className="font-mono text-xs">src/lib/instruments/items.ts</code>
          .
        </p>
      </div>

      {/* Pernyataan Skala Likert */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-base font-bold text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs text-primary-foreground">
              1
            </span>
            Pernyataan Tanggapan Siswa
          </h2>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
              SS · Sangat Setuju
            </span>
            <span className="rounded-full bg-accent px-2.5 py-1 text-primary">
              S · Setuju
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">
              TS · Tidak Setuju
            </span>
            <span className="rounded-full bg-red-100 px-2.5 py-1 text-red-800">
              STS · Sangat Tidak Setuju
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {ANGKET_SISWA_ITEMS.map((item) => (
            <div
              key={item.no}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center sm:gap-6 ${
                scores[item.no]
                  ? "border-primary/30 bg-accent/40"
                  : "border-border bg-background"
              }`}
            >
              <div className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs font-semibold text-muted-foreground">
                  {item.no}
                </span>
                <div className="space-y-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                    {item.aspect}
                  </p>
                  <p className="text-sm leading-relaxed text-foreground sm:text-base">
                    {item.statement}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 gap-1.5 pl-10 sm:pl-0">
                {LIKERT_OPTIONS.map((opt) => {
                  const selected = scores[item.no] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      title={opt.desc}
                      aria-pressed={selected}
                      onClick={() =>
                        setScores((prev) => ({ ...prev, [item.no]: opt.value }))
                      }
                      className={`h-10 min-w-[46px] rounded-xl border px-2.5 text-xs font-bold transition-all ${
                        selected
                          ? `${scaleColor[opt.value]} scale-105`
                          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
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
      </section>

      {/* Pertanyaan Terbuka */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2.5 text-base font-bold text-foreground">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs text-primary-foreground">
            2
          </span>
          <MessageSquareText className="size-4 text-primary" />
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
            placeholder="Misalnya: materi bergambar, LKPD, kuis interaktif, atau Tanya CHEM..."
            className="rounded-xl text-base"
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
            placeholder="Tuliskan kendala teknis atau bagian yang membingungkan (jika ada)..."
            className="rounded-xl text-base"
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
            placeholder="Tuliskan masukanmu agar e-modul ini semakin baik..."
            className="rounded-xl text-base"
          />
        </div>
      </section>

      {/* Bilah kirim lengket */}
      <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-border bg-background/90 p-4 shadow-xl shadow-primary/10 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <div className="h-2 w-full max-w-48 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${fillPct}%` }}
            />
          </div>
          <span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground">
            Terisi <strong className="text-foreground">{answeredCount}</strong>{" "}
            dari {totalItems} pernyataan
            {saved && (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                · <CheckCircle2 className="size-3.5" /> Tersimpan
              </span>
            )}
          </span>
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-11 gap-2 rounded-xl px-6 text-sm font-semibold shadow-md shadow-primary/25"
        >
          <Send className="size-4" />
          {isPending ? "Menyimpan..." : "Kirim Angket Respons"}
        </Button>
      </div>
    </form>
  );
}
