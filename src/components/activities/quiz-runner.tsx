"use client";

import { useState, useTransition } from "react";
import { Volume2, VolumeX } from "lucide-react";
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
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border py-3">
          <span className="text-sm text-muted-foreground">
            Efek suara umpan balik kuis
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSoundEnabled((v) => !v)}
              className="h-8 gap-1.5 text-xs"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="size-3.5" />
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
                className="h-8 text-xs"
              >
                Tes Suara
              </Button>
            )}
          </div>
        </div>

        <p className="border-l-2 border-amber-500 pl-3.5 text-sm leading-relaxed text-muted-foreground">
          <strong className="text-foreground">
            TODO-KONTEN: Bank soal kuis interaktif belum diisi.
          </strong>{" "}
          Soal kuis tidak boleh diambil dari bank soal tes penelitian
          (tryout/pretest/posttest). Tambahkan soal ke tabel{" "}
          <code className="font-mono text-xs">questions</code> dengan{" "}
          <code className="font-mono text-xs">bank = &apos;kuis&apos;</code> agar
          otomatis tampil di sini.
        </p>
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
      <div className="space-y-4 border-y border-border py-8">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Hasil Kuis
        </p>
        <p className="text-3xl font-semibold text-foreground">Skor {score}</p>
        <p className="text-sm text-muted-foreground">
          Menjawab benar {correctCount} dari {questions.length} soal.
        </p>
        <Button type="button" onClick={handleRestart} className="h-10 px-4">
          Ulangi Kuis
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="font-mono text-xs text-muted-foreground">
          Soal {currentIndex + 1} / {questions.length}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSoundEnabled((v) => !v)}
          className="h-8 gap-1.5 text-xs"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="size-3.5" />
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

      <p className="text-base leading-7 font-medium text-foreground">
        {currentQuestion.stem}
      </p>

      <div className="divide-y divide-border border-y border-border">
        {currentQuestion.options.map((opt) => {
          const isSelected = selectedChoice === opt.label;
          return (
            <button
              key={opt.label}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => setSelectedChoice(opt.label)}
              className={`flex w-full items-baseline gap-3.5 px-2 py-3 text-left text-base transition-colors ${
                isSelected
                  ? "bg-muted font-medium text-foreground"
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

      {feedback && (
        <div
          role="status"
          className={`border-l-2 pl-3.5 text-sm ${
            feedback.isCorrect
              ? "border-emerald-600 text-emerald-900"
              : "border-rose-600 text-rose-900"
          }`}
        >
          <p className="font-semibold">
            {feedback.isCorrect
              ? "Jawaban benar."
              : `Belum tepat. Kunci jawaban: ${feedback.correctKey}`}
          </p>
          {feedback.explanation && (
            <p className="mt-1 leading-relaxed text-muted-foreground">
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
            className="h-10 px-5 text-sm font-medium"
          >
            {isPending ? "Memeriksa..." : "Periksa Jawaban"}
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            onClick={handleNext}
            className="h-10 px-5 text-sm font-medium"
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
