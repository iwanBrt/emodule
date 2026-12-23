"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
    title: "Tryout (40 Soal)",
    desc: "Uji coba butir soal untuk analisis validitas, KR-20, kesukaran, daya pembeda, dan pengecoh.",
  },
  pretest: {
    title: "Pretest (20 Soal)",
    desc: "Tes awal (O1). Daftar soal otomatis disinkronkan dengan Posttest.",
  },
  posttest: {
    title: "Posttest (20 Soal)",
    desc: "Tes akhir (O2) menggunakan 20 soal yang sama dengan Pretest.",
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
        `${LABELS[type].title} ${nextOpen ? "dibuka" : "ditutup"}.`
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
        `${selectedPrePostIds.length} soal ditetapkan untuk Pretest & Posttest.`
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-3">
        {(["tryout", "pretest", "posttest"] as const).map((type) => {
          const row = sets[type];
          return (
            <div key={type} className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-foreground">
                    {LABELS[type].title}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] ${
                      row.is_open
                        ? "bg-primary/10 font-semibold text-primary"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {row.is_open ? "TERBUKA" : "TERTUTUP"}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {LABELS[type].desc}
                </p>
              </div>

              <div className="space-y-1">
                <Label htmlFor={`dur-${type}`} className="text-xs">
                  Durasi opsional (menit) · {row.question_ids.length} soal
                </Label>
                <Input
                  id={`dur-${type}`}
                  type="number"
                  min={1}
                  defaultValue={row.duration_min ?? ""}
                  placeholder="Tanpa batas waktu"
                  onBlur={(e) => saveDuration(type, e.target.value)}
                  className="h-10 rounded-xl text-sm"
                />
              </div>

              <Button
                type="button"
                variant={row.is_open ? "destructive" : "default"}
                disabled={isPending}
                onClick={() => toggleOpen(type)}
                className="h-10 w-full rounded-xl text-sm font-medium"
              >
                {row.is_open ? "Tutup Tes" : "Buka Tes"}
              </Button>
            </div>
          );
        })}
      </div>

      {/* Pemilih 20 soal dari bank tryout 40 soal */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Pemilihan 20 Soal Pretest &amp; Posttest
            </h2>
            <p className="text-xs text-muted-foreground">
              Terpilih:{" "}
              <strong className="font-mono text-foreground">
                {selectedPrePostIds.length}/20
              </strong>{" "}
              dari {tryoutQuestions.length} soal tryout.
            </p>
          </div>
          <Button
            type="button"
            disabled={isPending || selectedPrePostIds.length === 0}
            onClick={saveSelected20}
            className="h-9 px-4 text-xs font-medium"
          >
            Simpan ke Pretest &amp; Posttest
          </Button>
        </div>

        {tryoutQuestions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Bank tryout 40 soal belum di-seed. Jalankan{" "}
            <code className="font-mono text-xs">npm run seed</code>.
          </p>
        ) : (
          <div className="max-h-[32rem] divide-y divide-border overflow-y-auto rounded-xl border border-border">
            {tryoutQuestions.map((q) => {
              const checked = selectedPrePostIds.includes(q.id);
              return (
                <label
                  key={q.id}
                  className="flex cursor-pointer items-start gap-3 px-4 py-3 text-sm transition-colors hover:bg-accent/50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleQuestionId(q.id)}
                    className="mt-1 size-4 accent-primary"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      No. {q.number} · Indikator {q.indicator} · {q.level}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-foreground">
                      {q.stem}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
