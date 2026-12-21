"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveReflectionAction } from "@/lib/activities/actions";

interface RefleksiFormProps {
  initialData: { q1: string; q2: string; q3: string; q4: string };
  initialUpdatedAt: string | null;
}

const QUESTIONS = [
  { key: "q1" as const, label: "1. Pengetahuan baru apa yang kamu peroleh setelah mempelajari e-modul ini?" },
  { key: "q2" as const, label: "2. Bagian materi mana yang paling mudah kamu pahami?" },
  { key: "q3" as const, label: "3. Bagian materi mana yang masih terasa sulit?" },
  { key: "q4" as const, label: "4. Apakah fitur Tanya AI (CHEM) membantu kamu memahami materi?" },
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
      toast.success("Refleksi siswa berhasil disimpan.");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Card className="border border-border/80">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            4 Pertanyaan Refleksi Siswa
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {QUESTIONS.map((q) => (
            <div key={q.key} className="space-y-1.5">
              <Label htmlFor={`refleksi-${q.key}`} className="text-base leading-snug">
                {q.label}
              </Label>
              <Textarea
                id={`refleksi-${q.key}`}
                rows={3}
                value={form[q.key]}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [q.key]: e.target.value }))
                }
                placeholder="Tuliskan refleksimu dengan jujur..."
                className="text-base"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
          <CheckCircle2 className="size-4 text-primary" />
          <span>
            {savedAt
              ? `Terakhir disimpan: ${new Date(savedAt).toLocaleString("id-ID")}`
              : "Belum disimpan."}
          </span>
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-11 gap-2 px-5 text-base font-semibold"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="size-4" />
              <span>Simpan Refleksi</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
