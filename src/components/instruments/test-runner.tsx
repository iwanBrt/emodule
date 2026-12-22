"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
      toast.success("Jawaban tes dikirim dan dikunci.");
    });
  };

  if (submitted) {
    return (
      <div className="space-y-2 border-y border-border py-8">
        <h2 className="text-lg font-semibold text-foreground">
          {testLabel} Telah Dikirim
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Terima kasih. Jawaban Anda telah tersimpan di server. Pengiriman hanya
          dapat dilakukan satu kali tanpa menampilkan kunci jawaban.
        </p>
      </div>
    );
  }

  const answeredCount = Object.keys(choices).length;
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      <div className="sticky top-[53px] z-20 flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background/95 py-3 text-sm backdrop-blur">
        <span className="text-foreground">
          Terjawab{" "}
          <strong className="font-mono">
            {answeredCount}/{questions.length}
          </strong>{" "}
          <span className="text-xs text-muted-foreground">
            ({savingId ? "menyimpan..." : "tersimpan otomatis"})
          </span>
        </span>
        {remainingSec !== null && (
          <span
            className={`font-mono text-xs font-semibold ${
              remainingSec <= 300 ? "text-destructive" : "text-foreground"
            }`}
          >
            Sisa waktu {formatTime(remainingSec)}
          </span>
        )}
      </div>

      <div className="divide-y divide-border border-b border-border">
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
                const selected = choices[q.id] === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelect(q.id, opt.label)}
                    className={`flex w-full items-baseline gap-3 rounded-md px-3 py-2 text-left text-base transition-colors ${
                      selected
                        ? "bg-muted font-medium text-foreground ring-1 ring-foreground/20"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">
                      {opt.label}.
                    </span>
                    <span className="leading-relaxed">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          size="lg"
          disabled={isPending}
          onClick={handleSubmit}
          className="h-10 px-5 text-sm font-medium"
        >
          {isPending
            ? "Mengirim..."
            : `Kirim Jawaban ${testLabel} (Satu Kali Kirim)`}
        </Button>
      </div>
    </div>
  );
}
