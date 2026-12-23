"use client";

import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, Clock, CloudUpload, Lock, Send } from "lucide-react";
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
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-emerald-300/60 bg-emerald-50/70 p-8 text-center shadow-sm">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
          <CheckCircle2 className="size-6" />
        </span>
        <h2 className="text-xl font-bold text-foreground">
          {testLabel} Telah Dikirim
        </h2>
        <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          Terima kasih. Jawaban Anda telah tersimpan dan dikunci di server.
          Pengiriman hanya dapat dilakukan satu kali tanpa menampilkan kunci
          jawaban.
        </p>
      </div>
    );
  }

  const answeredCount = Object.keys(choices).length;
  const progressPct =
    questions.length > 0
      ? Math.round((answeredCount / questions.length) * 100)
      : 0;
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* Daftar Soal */}
      <div className="order-2 space-y-4 lg:order-1">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            id={`soal-${idx + 1}`}
            className="scroll-mt-24 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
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
                const selected = choices[q.id] === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelect(q.id, opt.label)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all sm:text-base ${
                      selected
                        ? "border-primary bg-accent font-medium text-foreground shadow-sm"
                        : "border-border bg-background hover:border-primary/40 hover:bg-accent/40"
                    }`}
                  >
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
                        selected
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
      </div>

      {/* Panel CBT Kanan (Sticky di Desktop) */}
      <aside className="order-1 space-y-4 lg:sticky lg:top-20 lg:order-2">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-md">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Progres Jawaban
              </p>
              <p className="mt-0.5 text-lg font-bold text-foreground">
                <span className="font-mono text-primary">{answeredCount}</span>{" "}
                / {questions.length} soal
              </p>
            </div>

            {remainingSec !== null && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-sm font-bold ${
                  remainingSec <= 300
                    ? "bg-destructive/15 text-destructive"
                    : "bg-accent text-primary"
                }`}
              >
                <Clock className="size-4" />
                {formatTime(remainingSec)}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CloudUpload className="size-3.5 text-primary" />
              {savingId ? "Menyimpan jawaban..." : "Tersimpan otomatis ke akun"}
            </p>
          </div>

          <div className="space-y-2 border-t border-border/70 pt-3">
            <p className="text-xs font-semibold text-muted-foreground">
              Navigasi Nomor Soal
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((q, idx) => {
                const done = Boolean(choices[q.id]);
                return (
                  <a
                    key={q.id}
                    href={`#soal-${idx + 1}`}
                    className={`flex h-8 items-center justify-center rounded-lg font-mono text-xs font-semibold transition-colors ${
                      done
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "border border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {idx + 1}
                  </a>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 border-t border-border/70 pt-3">
            <Button
              type="button"
              size="lg"
              disabled={isPending}
              onClick={handleSubmit}
              className="h-11 w-full gap-2 rounded-xl text-xs font-semibold shadow-md shadow-primary/25 sm:text-sm"
            >
              <Send className="size-4 shrink-0" />
              {isPending ? "Mengirim..." : "Kirim Jawaban (1x Kirim)"}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Lock className="size-3 text-primary" />
              Dikunci permanen setelah dikirim
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
