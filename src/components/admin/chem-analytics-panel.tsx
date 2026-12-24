"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import {
  BarChart3,
  Check,
  CheckSquare,
  Copy,
  FileText,
  Loader2,
  RotateCcw,
  SearchCode,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { ChemMessageRenderer } from "@/components/tutor/chem-message-renderer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { askAdminAnalyticsAiAction } from "@/lib/admin/ai-analytics";
import {
  ADMIN_AI_PRESETS,
  type AdminAiPresetId,
} from "@/lib/admin/ai-analytics-utils";
import type { ChatTurn } from "@/lib/tutor/ai-client";

const PRESET_ICONS: Record<AdminAiPresetId, typeof BarChart3> = {
  "perkembangan-siswa": BarChart3,
  miskonsepsi: SearchCode,
  "seleksi-soal": CheckSquare,
  "sintesis-bab4": FileText,
};

interface AnalyticsEntry {
  id: string;
  title: string;
  question: string;
  answer: string;
}

export function ChemAnalyticsPanel({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [entries, setEntries] = useState<AnalyticsEntry[]>([]);
  const [customInput, setCustomInput] = useState("");
  const [activePreset, setActivePreset] = useState<AdminAiPresetId | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const buildRecentTurns = (): ChatTurn[] =>
    entries.slice(-2).flatMap((e) => [
      { role: "user" as const, content: e.question },
      { role: "assistant" as const, content: e.answer },
    ]);

  const runAnalysis = (params: {
    presetId?: AdminAiPresetId;
    customQuestion?: string;
    displayTitle: string;
  }) => {
    if (isPending) return;
    setActivePreset(params.presetId ?? null);

    const recentTurns = buildRecentTurns();

    startTransition(async () => {
      const res = await askAdminAnalyticsAiAction({
        presetId: params.presetId,
        customQuestion: params.customQuestion,
        recentTurns,
      });

      if (!res.ok || !res.answer) {
        toast.error(res.error ?? "Gagal menjalankan analisis AI.");
        return;
      }

      const nextId = `an-${entries.length + 1}-${Date.now()}`;
      setEntries((prev) => [
        ...prev,
        {
          id: nextId,
          title: params.displayTitle,
          question:
            params.customQuestion ??
            ADMIN_AI_PRESETS.find((p) => p.id === params.presetId)?.prompt ??
            params.displayTitle,
          answer: res.answer!,
        },
      ]);
      if (params.customQuestion) {
        setCustomInput("");
      }
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = customInput.trim();
    if (q.length < 4) {
      toast.info("Ketik pertanyaan analisis minimal 4 karakter.");
      return;
    }
    runAnalysis({
      customQuestion: q,
      displayTitle: q,
    });
  };

  const handleCopy = async (entry: AnalyticsEntry) => {
    try {
      await navigator.clipboard.writeText(entry.answer);
      setCopiedId(entry.id);
      toast.success("Hasil analisis disalin ke papan klip.");
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      toast.error("Gagal menyalin teks.");
    }
  };

  return (
    <section
      aria-label="Asisten AI Peneliti CHEM Analytics"
      className="overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-accent/60 via-card to-card shadow-sm"
    >
      {/* Header Co-Pilot */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3.5">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-2xl border border-primary/25 bg-white shadow-xs">
            <Image
              src="/chem-avatar.png"
              alt="CHEM Analytics"
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                CHEM Analytics
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                <Sparkles className="size-3" />
                Co-Pilot Peneliti &amp; Guru
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Menginterpretasi statistik live server (N-Gain, KKTP 80, KR-20,
              butir Tryout), mendeteksi miskonsepsi siswa, dan menyusun draf
              narasi Bab IV tanpa mencemari log data siswa.
            </p>
          </div>
        </div>

        {entries.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => setEntries([])}
            className="h-9 gap-1.5 rounded-xl text-xs"
          >
            <RotateCcw className="size-3.5" />
            Bersihkan Sesi ({entries.length})
          </Button>
        )}
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* 4 Tombol Preset Satu-Klik */}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ADMIN_AI_PRESETS.map((preset) => {
            const Icon = PRESET_ICONS[preset.id];
            const isRunningThis = isPending && activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isPending}
                onClick={() =>
                  runAnalysis({
                    presetId: preset.id,
                    displayTitle: preset.label,
                  })
                }
                className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-border bg-card p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/45 hover:bg-accent/35 hover:shadow-md disabled:pointer-events-none disabled:opacity-60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    {isRunningThis ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Icon className="size-4" />
                    )}
                  </span>
                  <span className="text-[11px] font-semibold text-primary opacity-80 group-hover:opacity-100">
                    {isRunningThis ? "Menganalisis..." : "Jalankan →"}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground group-hover:text-primary">
                    {preset.label}
                  </p>
                  {!compact && (
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {preset.shortDesc}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Hasil Analisis */}
        {entries.length > 0 && (
          <div className="max-h-[560px] space-y-4 overflow-y-auto pr-1">
            {entries.map((entry) => (
              <article
                key={entry.id}
                className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-accent px-2.5 py-1 text-xs font-bold text-primary">
                      {entry.title}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Berdasarkan statistik deterministik server
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(entry)}
                    className="h-8 gap-1.5 rounded-lg text-xs"
                  >
                    {copiedId === entry.id ? (
                      <>
                        <Check className="size-3.5 text-emerald-600" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Salin Analisis
                      </>
                    )}
                  </Button>
                </div>

                <ChemMessageRenderer content={entry.answer} />
              </article>
            ))}
          </div>
        )}

        {isPending && (
          <div className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-accent/45 px-4 py-3 text-xs font-medium text-primary sm:text-sm">
            <Loader2 className="size-4 shrink-0 animate-spin" />
            <span>
              CHEM Analytics sedang membaca metrik statistik kelas, butir soal,
              dan log kesulitan siswa...
            </span>
          </div>
        )}

        {/* Input Pertanyaan Lanjutan Peneliti/Guru */}
        <form
          onSubmit={handleCustomSubmit}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <Textarea
              rows={2}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleCustomSubmit(e);
                }
              }}
              maxLength={900}
              disabled={isPending}
              placeholder="Tanyakan analisis lanjutan ke CHEM Analytics (mis. 'Bandingkan ketuntasan kelas XI-IPA-1 dan XI-IPA-2' atau 'Siswa mana yang sering bertanya Kc tetapi posttest masih < 80?')..."
              className="min-h-[54px] resize-none rounded-2xl bg-background text-sm"
            />
          </div>
          <Button
            type="submit"
            disabled={isPending || customInput.trim().length < 4}
            className="h-12 shrink-0 gap-2 rounded-2xl px-5 text-sm font-semibold shadow-sm shadow-primary/25"
          >
            {isPending && activePreset === null ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            Analisis Data
          </Button>
        </form>
      </div>
    </section>
  );
}
