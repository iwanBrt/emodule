"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, Lock, LockOpen, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateTestSetAction } from "@/lib/admin/actions";
import type { TestType } from "@/lib/instruments/actions";

interface TestSetRow {
  type: TestType;
  is_open: boolean;
  duration_min: number | null;
  question_ids: string[];
}

interface QuestionSummary {
  id: string;
  number: number;
  indicator: string;
  level: string;
  stem: string;
}

interface TesManagerProps {
  testSets: Record<TestType, TestSetRow>;
  tryoutQuestions: QuestionSummary[];
}

const LABELS: Record<TestType, { title: string; desc: string }> = {
  tryout: {
    title: "Set Tryout (40 Soal Uji Coba)",
    desc: "Dikerjakan kelas uji coba untuk analisis validitas, reliabilitas KR-20, kesukaran, daya pembeda, dan pengecoh.",
  },
  pretest: {
    title: "Set Pretest (20 Soal Terpilih)",
    desc: "Tes awal (O1). Daftar 20 soal otomatis disinkronkan dengan Posttest.",
  },
  posttest: {
    title: "Set Posttest (20 Soal Terpilih)",
    desc: "Tes akhir (O2) menggunakan 20 soal yang sama persis dengan Pretest.",
  },
};

export function TesManager({ testSets, tryoutQuestions }: TesManagerProps) {
  const [sets, setSets] = useState(testSets);
  const [selectedPrePostIds, setSelectedPrePostIds] = useState<string[]>(
    testSets.pretest.question_ids
  );
  const [isPending, startTransition] = useTransition();

  const toggleOpen = (type: TestType) => {
    const current = sets[type];
    const nextOpen = !current.is_open;
    const questionIds =
      type === "tryout"
        ? current.question_ids.length > 0
          ? current.question_ids
          : tryoutQuestions.map((q) => q.id)
        : selectedPrePostIds;

    startTransition(async () => {
      const res = await updateTestSetAction({
        type,
        isOpen: nextOpen,
        durationMin: current.duration_min,
        questionIds,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal mengubah status tes.");
        return;
      }
      setSets((prev) => ({
        ...prev,
        [type]: { ...prev[type], is_open: nextOpen, question_ids: questionIds },
      }));
      toast.success(
        `${LABELS[type].title} berhasil ${nextOpen ? "dibuka" : "ditutup"}.`
      );
    });
  };

  const saveDuration = (type: TestType, rawValue: string) => {
    const parsed = rawValue.trim() === "" ? null : Number(rawValue);
    if (parsed !== null && (!Number.isFinite(parsed) || parsed <= 0)) {
      toast.error("Durasi harus berupa angka menit > 0 atau dikosongkan.");
      return;
    }

    startTransition(async () => {
      const res = await updateTestSetAction({
        type,
        isOpen: sets[type].is_open,
        durationMin: parsed,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan durasi.");
        return;
      }
      setSets((prev) => ({
        ...prev,
        [type]: { ...prev[type], duration_min: parsed },
      }));
      toast.success("Durasi tes diperbarui.");
    });
  };

  const toggleQuestionId = (id: string) => {
    setSelectedPrePostIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const saveSelected20 = () => {
    startTransition(async () => {
      const res = await updateTestSetAction({
        type: "pretest",
        isOpen: sets.pretest.is_open,
        durationMin: sets.pretest.duration_min,
        questionIds: selectedPrePostIds,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan pilihan soal.");
        return;
      }
      toast.success(
        `${selectedPrePostIds.length} soal berhasil ditetapkan untuk Pretest & Posttest.`
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {(["tryout", "pretest", "posttest"] as const).map((type) => {
          const row = sets[type];
          return (
            <Card key={type} className="border border-border/80">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">
                  {LABELS[type].title}
                </CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  {LABELS[type].desc}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Jumlah soal terpasang:{" "}
                  <strong className="text-foreground">
                    {row.question_ids.length}
                  </strong>
                </p>

                <div className="space-y-1">
                  <Label htmlFor={`dur-${type}`} className="text-xs">
                    Durasi opsional (menit)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id={`dur-${type}`}
                      type="number"
                      min={1}
                      defaultValue={row.duration_min ?? ""}
                      placeholder="Tanpa batas"
                      onBlur={(e) => saveDuration(type, e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  variant={row.is_open ? "destructive" : "default"}
                  disabled={isPending}
                  onClick={() => toggleOpen(type)}
                  className="h-10 w-full gap-1.5"
                >
                  {isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : row.is_open ? (
                    <Lock className="size-4" />
                  ) : (
                    <LockOpen className="size-4" />
                  )}
                  <span>{row.is_open ? "Tutup Tes" : "Buka Tes"}</span>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pemilih 20 soal dari bank tryout 40 soal */}
      <Card className="border border-border/80">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold">
                Pilih 20 Soal Valid untuk Pretest &amp; Posttest
              </CardTitle>
              <CardDescription>
                Terpilih saat ini:{" "}
                <strong className="text-primary">
                  {selectedPrePostIds.length} / 20
                </strong>{" "}
                dari {tryoutQuestions.length} soal bank tryout.
              </CardDescription>
            </div>
            <Button
              type="button"
              disabled={isPending || selectedPrePostIds.length === 0}
              onClick={saveSelected20}
              className="h-10 gap-1.5"
            >
              <Save className="size-4" />
              <span>Simpan ke Pretest &amp; Posttest</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {tryoutQuestions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Bank tryout 40 soal belum di-seed. Jalankan{" "}
              <code className="font-mono text-xs">npm run seed</code> setelah
              mengisi <code>.env.local</code>.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {tryoutQuestions.map((q) => {
                const checked = selectedPrePostIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => toggleQuestionId(q.id)}
                    className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      checked
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 size-4 shrink-0 ${
                        checked ? "text-primary" : "opacity-30"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">
                        No. {q.number} • {q.indicator} ({q.level})
                      </p>
                      <p className="line-clamp-2 leading-relaxed">{q.stem}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
