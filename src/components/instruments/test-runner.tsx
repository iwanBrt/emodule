"use client";

import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, Clock, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  autosaveTestAnswerAction,
  submitTestAttemptAction,
  type SafeTestQuestion,
} from "@/lib/instruments/actions";

interface TestRunnerProps {
  attemptId: string;
  testLabel: string;
  questions: SafeTestQuestion[];
  initialChoices: Record<string, string>;
  durationMin: number | null;
  startedAt: string;
}

export function TestRunner({
  attemptId,
  testLabel,
  questions,
  initialChoices,
  durationMin,
  startedAt,
}: TestRunnerProps) {
  const [choices, setChoices] =
    useState<Record<string, string>>(initialChoices);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [remainingSec, setRemainingSec] = useState<number | null>(
    durationMin ? durationMin * 60 : null
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!durationMin || submitted) return;

    const computeRemaining = () => {
      const elapsed = Math.floor(
        (Date.now() - new Date(startedAt).getTime()) / 1000
      );
      return Math.max(0, durationMin * 60 - elapsed);
    };

    const tick = () => {
      const next = computeRemaining();
      setRemainingSec(next);
      if (next <= 0) {
        startTransition(async () => {
          const res = await submitTestAttemptAction(attemptId);
          if (res.ok) {
            setSubmitted(true);
            toast.info("Waktu habis. Jawaban tes telah dikirim otomatis.");
          }
        });
      }
    };

    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [durationMin, startedAt, submitted, attemptId]);

  const handleSelect = async (questionId: string, label: string) => {
    if (submitted) return;
    setChoices((prev) => ({ ...prev, [questionId]: label }));
    setSavingId(questionId);
    const res = await autosaveTestAnswerAction(attemptId, questionId, label);
    setSavingId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Gagal menyimpan jawaban sementara.");
    }
  };

  const handleSubmit = () => {
    const answeredCount = Object.keys(choices).length;
    if (
      answeredCount < questions.length &&
      !window.confirm(
        `Baru ${answeredCount} dari ${questions.length} soal dijawab. Kirim sekarang? Pengiriman hanya bisa dilakukan satu kali.`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await submitTestAttemptAction(attemptId);
      if (!res.ok) {
        toast.error(res.error ?? "Gagal mengirim jawaban tes.");
        return;
      }
      setSubmitted(true);
      toast.success("Jawaban tes berhasil dikirim dan dikunci.");
    });
  };

  if (submitted) {
    return (
      <Card className="border border-primary/25 bg-primary/5 text-center">
        <CardHeader className="items-center space-y-2">
          <CheckCircle2 className="size-10 text-primary" />
          <CardTitle className="text-xl font-bold">
            {testLabel} Telah Dikirim
          </CardTitle>
        </CardHeader>
        <CardContent className="text-base text-muted-foreground">
          Terima kasih. Jawaban Anda telah tersimpan di server. Sesuai aturan
          tes penelitian, pengiriman hanya dapat dilakukan satu kali tanpa
          menampilkan kunci jawaban.
        </CardContent>
      </Card>
    );
  }

  const answeredCount = Object.keys(choices).length;
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">
      {/* Status bar */}
      <div className="sticky top-[62px] z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card/95 p-3 shadow-xs backdrop-blur">
        <p className="text-sm font-semibold text-foreground">
          Terjawab: {answeredCount} / {questions.length} soal{" "}
          {savingId ? (
            <span className="text-xs font-normal text-muted-foreground">
              (menyimpan...)
            </span>
          ) : (
            <span className="text-xs font-normal text-primary">
              (tersimpan otomatis)
            </span>
          )}
        </p>
        {remainingSec !== null && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
              remainingSec <= 300
                ? "bg-destructive/15 text-destructive"
                : "bg-secondary text-secondary-foreground"
            }`}
          >
            <Clock className="size-3.5" />
            <span>Sisa waktu {formatTime(remainingSec)}</span>
          </span>
        )}
      </div>

      {/* Daftar soal tanpa kunci & tanpa Tanya CHEM */}
      <div className="space-y-4">
        {questions.map((q, idx) => (
          <Card key={q.id} className="border border-border/80">
            <CardHeader className="pb-2">
              <CardTitle className="text-base leading-relaxed font-medium">
                {idx + 1}. {q.stem}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {q.options.map((opt) => {
                const selected = choices[q.id] === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelect(q.id, opt.label)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-base transition-colors ${
                      selected
                        ? "border-primary bg-primary/10 font-medium text-foreground"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-bold text-secondary-foreground">
                      {opt.label}
                    </span>
                    <span className="leading-relaxed">{opt.text}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <Button
          type="button"
          size="lg"
          disabled={isPending}
          onClick={handleSubmit}
          className="h-11 w-full gap-2 text-base font-semibold"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Mengirim jawaban...</span>
            </>
          ) : (
            <>
              <Send className="size-4" />
              <span>Kirim Jawaban {testLabel} (Satu Kali Kirim)</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
