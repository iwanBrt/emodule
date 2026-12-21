"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Info, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
      <Card className="border border-amber-300/70 bg-amber-50">
        <CardContent className="flex items-start gap-3 pt-4 text-sm text-amber-950">
          <Info className="mt-0.5 size-5 shrink-0 text-amber-700" />
          <div className="space-y-1">
            <p className="font-semibold">
              TODO-KONTEN: Bank soal evaluasi akhir belum diisi
            </p>
            <p className="leading-relaxed">
              Soal evaluasi akhir disusun peneliti dan diverifikasi ahli materi,
              terpisah dari soal pretest/posttest. Setelah dimasukkan ke tabel{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                questions
              </code>{" "}
              (<code className="font-mono text-xs">bank = &apos;evaluasi&apos;</code>),
              halaman ini otomatis menampilkan soal dan menghitung skor di
              server setelah dikirim.
            </p>
          </div>
        </CardContent>
      </Card>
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
      toast.success("Evaluasi selesai dinilai di server.");
    });
  };

  return (
    <div className="space-y-5">
      {result && (
        <Card className="border border-primary/30 bg-primary/5">
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle2 className="size-5" />
              <CardTitle className="text-xl font-bold">
                Skor Evaluasi: {result.score}
              </CardTitle>
            </div>
            <CardDescription className="text-base text-foreground">
              Benar {result.correctCount} dari {result.totalCount} soal.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {questions.map((q, idx) => (
          <Card key={q.id} className="border border-border/80">
            <CardHeader className="pb-2">
              <CardTitle className="text-base leading-relaxed font-medium">
                {idx + 1}. {q.stem}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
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
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-base transition-colors ${
                      active
                        ? "border-primary bg-primary/10 font-medium"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-bold text-secondary-foreground">
                      {opt.label}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        ))}

        {!result && (
          <Button
            type="submit"
            size="lg"
            disabled={isPending}
            className="h-11 w-full gap-2 text-base font-semibold"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Menilai di server...</span>
              </>
            ) : (
              <>
                <Send className="size-4" />
                <span>Kirim Evaluasi Akhir</span>
              </>
            )}
          </Button>
        )}
      </form>
    </div>
  );
}
