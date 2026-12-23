"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Award, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  submitEvaluasiAction,
  type PublicQuestion,
} from "@/lib/activities/actions";

interface EvaluasiRunnerProps {
  questions: PublicQuestion[];
}

export function EvaluasiRunner({ questions }: EvaluasiRunnerProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    totalCount: number;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (questions.length === 0) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950 shadow-sm">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />
        <p>
          <strong>TODO-KONTEN: Bank soal evaluasi akhir belum diisi.</strong>{" "}
          Soal evaluasi akhir disusun peneliti dan diverifikasi ahli materi
          (terpisah dari soal pretest/posttest). Setelah dimasukkan ke tabel{" "}
          <code className="font-mono text-xs">questions</code> dengan{" "}
          <code className="font-mono text-xs">bank = &apos;evaluasi&apos;</code>
          , halaman ini otomatis menampilkan soal dan menghitung skor di server.
        </p>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await submitEvaluasiAction(answers);
      if (
        !res.ok ||
        res.score === undefined ||
        res.correctCount === undefined ||
        res.totalCount === undefined
      ) {
        toast.error(res.error ?? "Gagal mengirim evaluasi.");
        return;
      }
      setResult({
        score: res.score,
        correctCount: res.correctCount,
        totalCount: res.totalCount,
      });
      toast.success("Evaluasi selesai dinilai.");
    });
  };

  return (
    <div className="space-y-6">
      {result && (
        <div className="flex flex-col items-center gap-2 rounded-3xl border border-primary/30 bg-gradient-to-br from-accent to-card p-8 text-center shadow-md">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/30">
            <Award className="size-6" />
          </span>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Hasil Evaluasi Akhir
          </p>
          <p className="text-5xl font-bold tracking-tight text-foreground">
            {result.score}
          </p>
          <p className="text-sm text-muted-foreground">
            Menjawab benar{" "}
            <strong className="text-foreground">{result.correctCount}</strong>{" "}
            dari{" "}
            <strong className="text-foreground">{result.totalCount}</strong>{" "}
            soal.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-xs font-bold text-primary">
                {idx + 1}
              </span>
              <p className="text-base leading-7 font-medium text-foreground">
                {q.stem}
              </p>
            </div>

            <div className="space-y-2 sm:pl-10">
              {q.options.map((opt) => {
                const active = answers[q.id] === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={Boolean(result)}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: opt.label }))
                    }
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all sm:text-base ${
                      active
                        ? "border-primary bg-accent font-medium text-foreground shadow-sm"
                        : "border-border bg-background hover:border-primary/40 hover:bg-accent/40"
                    }`}
                  >
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span className="leading-relaxed">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {!result && (
          <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-border bg-background/90 p-4 shadow-xl shadow-primary/10 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-3">
              <div className="h-2 w-full max-w-48 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="whitespace-nowrap text-xs text-muted-foreground">
                Terjawab{" "}
                <strong className="text-foreground">{answeredCount}</strong>{" "}
                dari {questions.length} soal
              </span>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="h-11 gap-2 rounded-xl px-6 text-sm font-semibold shadow-md shadow-primary/25"
            >
              <Send className="size-4" />
              {isPending ? "Menilai..." : "Kirim Evaluasi Akhir"}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
