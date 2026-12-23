"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { BookOpen, RotateCcw, Volume2, VolumeX, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  checkQuizAnswerAction,
  type PublicQuestion,
} from "@/lib/activities/actions";

interface QuizRunnerProps {
  questions: PublicQuestion[];
}

function playFeedbackTone(kind: "correct" | "wrong") {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === "correct") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(240, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.start();
      osc.stop(ctx.currentTime + 0.23);
    }
  } catch {
    // Abaikan jika browser memblokir audio
  }
}

export function QuizRunner({ questions }: QuizRunnerProps) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    correctKey: string;
    explanation: string | null;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (questions.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <span className="text-sm font-medium text-foreground">
            Pengaturan efek suara umpan balik kuis
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSoundEnabled((v) => !v)}
              className="h-9 gap-1.5 rounded-xl text-xs font-semibold"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="size-3.5 text-primary" />
                  <span>Suara Aktif</span>
                </>
              ) : (
                <>
                  <VolumeX className="size-3.5" />
                  <span>Suara Mati</span>
                </>
              )}
            </Button>
            {soundEnabled && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => playFeedbackTone("correct")}
                className="h-9 rounded-xl text-xs font-semibold"
              >
                Tes Suara
              </Button>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
              <Zap className="size-6" />
            </span>
            <div className="space-y-1">
              <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-900">
                Menunggu Bank Soal Kuis
              </span>
              <h2 className="text-lg font-bold text-foreground sm:text-xl">
                Bank Soal Kuis Interaktif Belum Diisi
              </h2>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Soal kuis tidak boleh diambil dari bank soal tes penelitian
            (tryout/pretest/posttest). Tambahkan soal ke tabel{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              questions
            </code>{" "}
            dengan{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              bank = &apos;kuis&apos;
            </code>{" "}
            agar otomatis tampil dan dapat dimainkan di sini.
          </p>
          <div className="mt-6 border-t border-border/70 pt-5">
            <Button
              render={<Link href="/materi/konsep-dasar" />}
              size="lg"
              className="h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              <BookOpen className="size-4" />
              Kembali Pelajari Materi
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  const handleCheck = () => {
    if (!selectedChoice) {
      toast.error("Pilih salah satu jawaban terlebih dahulu.");
      return;
    }

    startTransition(async () => {
      const res = await checkQuizAnswerAction(
        currentQuestion.id,
        selectedChoice
      );
      if (!res.ok || res.isCorrect === undefined || !res.correctKey) {
        toast.error(res.error ?? "Gagal memeriksa jawaban kuis.");
        return;
      }

      if (soundEnabled) {
        playFeedbackTone(res.isCorrect ? "correct" : "wrong");
      }

      if (res.isCorrect) {
        setCorrectCount((c) => c + 1);
      }

      setFeedback({
        isCorrect: res.isCorrect,
        correctKey: res.correctKey,
        explanation: res.explanation ?? null,
      });
    });
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedChoice(null);
    setFeedback(null);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedChoice(null);
    setFeedback(null);
    setCorrectCount(0);
    setFinished(false);
  };

  if (finished) {
    const score = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
        <p className="rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Hasil Kuis Interaktif
        </p>
        <p className="text-6xl font-bold tracking-tight text-primary">{score}</p>
        <p className="text-sm text-muted-foreground sm:text-base">
          Menjawab benar <strong className="text-foreground">{correctCount}</strong>{" "}
          dari <strong className="text-foreground">{questions.length}</strong>{" "}
          soal.
        </p>
        <Button
          type="button"
          onClick={handleRestart}
          className="mt-2 h-11 gap-2 rounded-xl px-6 font-semibold shadow-sm"
        >
          <RotateCcw className="size-4" />
          Ulangi Kuis
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-3.5 shadow-sm">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${((currentIndex + (feedback ? 1 : 0)) / questions.length) * 100}%`,
            }}
          />
        </div>
        <span className="shrink-0 font-mono text-xs font-bold text-foreground">
          Soal {currentIndex + 1} / {questions.length}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSoundEnabled((v) => !v)}
          className="h-8 gap-1.5 rounded-xl text-xs font-semibold"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="size-3.5 text-primary" />
              <span>Suara Aktif</span>
            </>
          ) : (
            <>
              <VolumeX className="size-3.5" />
              <span>Suara Mati</span>
            </>
          )}
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 text-base leading-7 font-medium text-foreground shadow-sm">
        {currentQuestion.stem}
      </div>

      <div className="space-y-2.5">
        {currentQuestion.options.map((opt) => {
          const isSelected = selectedChoice === opt.label;
          return (
            <button
              key={opt.label}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => setSelectedChoice(opt.label)}
              className={`flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-base transition-all ${
                isSelected
                  ? "border-primary bg-accent font-medium text-foreground shadow-sm"
                  : "border-border bg-card hover:border-primary/40 hover:bg-accent/40"
              }`}
            >
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
                  isSelected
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

      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border p-4 text-sm ${
            feedback.isCorrect
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-rose-300 bg-rose-50 text-rose-900"
          }`}
        >
          <p className="font-bold">
            {feedback.isCorrect
              ? "Jawaban benar!"
              : `Belum tepat. Kunci jawaban: ${feedback.correctKey}`}
          </p>
          {feedback.explanation && (
            <p className="mt-1 leading-relaxed text-foreground/80">
              {feedback.explanation}
            </p>
          )}
        </div>
      )}

      <div>
        {!feedback ? (
          <Button
            type="button"
            size="lg"
            disabled={isPending || !selectedChoice}
            onClick={handleCheck}
            className="h-11 rounded-xl px-6 text-sm font-semibold shadow-md shadow-primary/25"
          >
            {isPending ? "Memeriksa..." : "Periksa Jawaban"}
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            onClick={handleNext}
            className="h-11 rounded-xl px-6 text-sm font-semibold shadow-md shadow-primary/25"
          >
            {currentIndex + 1 >= questions.length
              ? "Lihat Skor Akhir"
              : "Soal Berikutnya"}
          </Button>
        )}
      </div>
    </div>
  );
}
