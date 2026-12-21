"use client";

import { useState, useTransition } from "react";
import {
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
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
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3.5">
          <p className="text-sm font-medium text-foreground">
            Pengaturan Efek Suara Kuis
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSoundEnabled((v) => !v)}
              className="h-9 gap-1.5"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="size-4 text-primary" />
                  <span>Suara Aktif</span>
                </>
              ) : (
                <>
                  <VolumeX className="size-4 text-muted-foreground" />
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
                className="h-9"
              >
                Tes Suara
              </Button>
            )}
          </div>
        </div>

        <Card className="border border-amber-300/70 bg-amber-50">
          <CardContent className="flex items-start gap-3 pt-4 text-sm text-amber-950">
            <Info className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div className="space-y-1">
              <p className="font-semibold">
                TODO-KONTEN: Bank soal kuis interaktif belum diisi
              </p>
              <p className="leading-relaxed">
                Sesuai aturan penelitian, soal kuis tidak boleh diambil dari bank
                soal tes penelitian (tryout/pretest/posttest) dan tidak boleh
                dikarang tanpa verifikasi ahli. Tambahkan soal ke tabel{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                  questions
                </code>{" "}
                dengan{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                  bank = &apos;kuis&apos;
                </code>{" "}
                agar langsung tampil di sini dengan umpan balik, penjelasan,
                skor, dan efek suara.
              </p>
            </div>
          </CardContent>
        </Card>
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
      <Card className="border border-primary/25 text-center">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl font-bold text-primary">
            Skor Kuis: {score}
          </CardTitle>
          <CardDescription className="text-base">
            Kamu menjawab benar {correctCount} dari {questions.length} soal.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            size="lg"
            onClick={handleRestart}
            className="h-11 gap-2"
          >
            <RotateCcw className="size-4" />
            <span>Ulangi Kuis</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3.5">
        <p className="text-sm font-semibold text-foreground">
          Soal {currentIndex + 1} dari {questions.length}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSoundEnabled((v) => !v)}
          className="h-9 gap-1.5"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="size-4 text-primary" />
              <span>Suara Aktif</span>
            </>
          ) : (
            <>
              <VolumeX className="size-4 text-muted-foreground" />
              <span>Suara Mati</span>
            </>
          )}
        </Button>
      </div>

      <Card className="border border-border/80">
        <CardHeader>
          <CardTitle className="text-base leading-relaxed font-medium">
            {currentQuestion.stem}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {currentQuestion.options.map((opt) => {
            const isSelected = selectedChoice === opt.label;
            return (
              <button
                key={opt.label}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => setSelectedChoice(opt.label)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-base transition-colors ${
                  isSelected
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

          {feedback && (
            <div
              role="status"
              className={`rounded-xl border p-4 text-sm ${
                feedback.isCorrect
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                  : "border-rose-300 bg-rose-50 text-rose-950"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {feedback.isCorrect ? (
                  <>
                    <CheckCircle2 className="size-4 text-emerald-700" />
                    <span>Jawaban Benar!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="size-4 text-rose-700" />
                    <span>Belum Tepat. Kunci jawaban: {feedback.correctKey}</span>
                  </>
                )}
              </div>
              {feedback.explanation && (
                <p className="mt-1.5 leading-relaxed">{feedback.explanation}</p>
              )}
            </div>
          )}

          <div className="pt-2">
            {!feedback ? (
              <Button
                type="button"
                size="lg"
                disabled={isPending || !selectedChoice}
                onClick={handleCheck}
                className="h-11 w-full text-base font-semibold"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Memeriksa jawaban...</span>
                  </>
                ) : (
                  <span>Periksa Jawaban</span>
                )}
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                onClick={handleNext}
                className="h-11 w-full text-base font-semibold"
              >
                {currentIndex + 1 >= questions.length
                  ? "Lihat Skor Akhir"
                  : "Soal Berikutnya"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
