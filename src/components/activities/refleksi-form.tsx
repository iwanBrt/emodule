"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Clock, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveReflectionAction } from "@/lib/activities/actions";

interface RefleksiFormProps {
  initialData: { q1: string; q2: string; q3: string; q4: string };
  initialUpdatedAt: string | null;
}

const QUESTIONS = [
  {
    key: "q1" as const,
    no: "01",
    label:
      "Pengetahuan baru apa yang kamu peroleh setelah mempelajari e-modul ini?",
  },
  {
    key: "q2" as const,
    no: "02",
    label: "Bagian materi mana yang paling mudah kamu pahami?",
  },
  {
    key: "q3" as const,
    no: "03",
    label: "Bagian materi mana yang masih terasa sulit?",
  },
  {
    key: "q4" as const,
    no: "04",
    label: "Apakah fitur Tanya AI (CHEM) membantu kamu memahami materi?",
  },
];

export function RefleksiForm({
  initialData,
  initialUpdatedAt,
}: RefleksiFormProps) {
  const [form, setForm] = useState(initialData);
  const [savedAt, setSavedAt] = useState<string | null>(initialUpdatedAt);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveReflectionAction(form);
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan refleksi.");
        return;
      }
      setSavedAt(res.savedAt ?? new Date().toISOString());
      toast.success("Refleksi siswa disimpan.");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {QUESTIONS.map((q) => (
          <div
            key={q.key}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-primary">
                {q.no}
              </span>
              <Label
                htmlFor={`refleksi-${q.key}`}
                className="text-sm leading-relaxed font-semibold text-foreground sm:text-base"
              >
                {q.label}
              </Label>
            </div>
            <Textarea
              id={`refleksi-${q.key}`}
              rows={3}
              value={form[q.key]}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, [q.key]: e.target.value }))
              }
              placeholder="Tuliskan refleksimu dengan jujur..."
              className="rounded-xl text-base"
            />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {savedAt ? (
            <>
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              <span>
                Terakhir disimpan:{" "}
                <strong className="text-foreground">
                  {new Date(savedAt).toLocaleString("id-ID")}
                </strong>
              </span>
            </>
          ) : (
            <>
              <Clock className="size-4 shrink-0" />
              <span>Belum disimpan.</span>
            </>
          )}
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-11 gap-2 rounded-xl px-6 text-sm font-semibold shadow-md shadow-primary/25"
        >
          <Save className="size-4" />
          {isPending ? "Menyimpan..." : "Simpan Refleksi"}
        </Button>
      </div>
    </form>
  );
}
