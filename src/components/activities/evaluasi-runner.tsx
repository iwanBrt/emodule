"use client";

import { useState, useTransition } from "react";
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
      <p className="border-l-2 border-amber-500 pl-3.5 text-sm leading-relaxed text-muted-foreground">
        <strong className="text-foreground">
          TODO-KONTEN: Bank soal evaluasi akhir belum diisi.
        </strong>{" "}
        Soal evaluasi akhir disusun peneliti dan diverifikasi ahli materi
        (terpisah dari soal pretest/posttest). Setelah dimasukkan ke tabel{" "}
        <code className="font-mono text-xs">questions</code> dengan{" "}
        <code className="font-mono text-xs">bank = &apos;evaluasi&apos;</code>,
        halaman ini otomatis menampilkan soal dan menghitung skor di server.
      </p>
    );
  }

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
    <div className="space-y-8">
      {result && (
        <div className="space-y-1 border-y border-border py-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Hasil Evaluasi Akhir
          </p>
          <p className="text-2xl font-semibold text-foreground">
            Skor {result.score}
          </p>
          <p className="text-sm text-muted-foreground">
            Benar {result.correctCount} dari {result.totalCount} soal.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="divide-y divide-border border-y border-border">
          {questions.map((q, idx) => (
            <div key={q.id} className="space-y-3 py-6">
              <p className="text-base leading-7 font-medium text-foreground">
                <span className="mr-2 font-mono text-xs text-muted-foreground">
                  {idx + 1}.
                </span>
                {q.stem}
              </p>
              <div className="space-y-1.5 pl-5">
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
                      className={`flex w-full items-baseline gap-3 rounded-md px-3 py-2 text-left text-base transition-colors ${
                        active
                          ? "bg-muted font-medium text-foreground ring-1 ring-foreground/20"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">
                        {opt.label}.
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {!result && (
          <Button
            type="submit"
            size="lg"
            disabled={isPending}
            className="h-10 px-5 text-sm font-medium"
          >
            {isPending ? "Menilai..." : "Kirim Evaluasi Akhir"}
          </Button>
        )}
      </form>
    </div>
  );
}
