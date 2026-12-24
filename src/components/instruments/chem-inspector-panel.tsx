"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import {
  Bot,
  Check,
  ClipboardPaste,
  Compass,
  FilePenLine,
  FlaskConical,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { ChemMessageRenderer } from "@/components/tutor/chem-message-renderer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  askValidatorInspectorAction,
  draftValidatorRevisionNotesAction,
  testStudentTutorForValidatorAction,
} from "@/lib/instruments/ai-validator";
import {
  extractActionableScoredItems,
  TUTOR_STRESS_TEST_SCENARIOS,
  VALIDATOR_COVERAGE_PROMPTS,
} from "@/lib/instruments/ai-validator-utils";
import type { ChatTurn } from "@/lib/tutor/ai-client";

type InspectorTab = "sandbox-tutor" | "catatan-revisi" | "cakupan-modul";

interface ChemInspectorPanelProps {
  type: "materi" | "media";
  scores: Record<number, number>;
  verdict: "tanpa_revisi" | "revisi" | "belum_layak";
  existingComment: string;
  onApplyRevisionDraft: (draft: string, mode: "replace" | "append") => void;
}

export function ChemInspectorPanel({
  type,
  scores,
  verdict,
  existingComment,
  onApplyRevisionDraft,
}: ChemInspectorPanelProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>("sandbox-tutor");

  // State Tab 1: Sandbox Uji Tutor Siswa
  const [tutorQuestion, setTutorQuestion] = useState("");
  const [tutorContext, setTutorContext] = useState(
    "Materi 2: Tetapan Kesetimbangan Konsentrasi (Kc)"
  );
  const [tutorResult, setTutorResult] = useState<{
    question: string;
    context: string;
    answer: string;
  } | null>(null);

  // State Tab 2: Draf Catatan Revisi
  const [revisionDraft, setRevisionDraft] = useState("");
  const [appliedOnce, setAppliedOnce] = useState(false);

  // State Tab 3: Tanya Cakupan Modul
  const [coverageInput, setCoverageInput] = useState("");
  const [coverageHistory, setCoverageHistory] = useState<
    { question: string; answer: string }[]
  >([]);

  const [isPending, startTransition] = useTransition();

  const { lowItems, moderateItems, filledCount, totalItems } =
    extractActionableScoredItems(type, scores);

  const runTutorStressTest = (pageContext: string, question: string) => {
    if (isPending) return;
    startTransition(async () => {
      const res = await testStudentTutorForValidatorAction({
        pageContext,
        question,
      });
      if (!res.ok || !res.answer) {
        toast.error(res.error ?? "Gagal menjalankan simulasi tutor siswa.");
        return;
      }
      setTutorResult({
        question,
        context: pageContext,
        answer: res.answer,
      });
    });
  };

  const handleGenerateRevisionDraft = () => {
    if (isPending) return;
    if (filledCount === 0) {
      toast.info(
        "Berikan skor pada minimal beberapa butir terlebih dahulu agar catatan revisi relevan."
      );
      return;
    }

    startTransition(async () => {
      const res = await draftValidatorRevisionNotesAction({
        type,
        verdict,
        scores,
        existingComment,
      });
      if (!res.ok || !res.draft) {
        toast.error(res.error ?? "Gagal menyusun draf catatan revisi.");
        return;
      }
      setRevisionDraft(res.draft);
      setAppliedOnce(false);
    });
  };

  const runCoverageQuestion = (questionText: string) => {
    const q = questionText.trim();
    if (isPending || q.length < 4) return;

    const recentTurns: ChatTurn[] = coverageHistory.slice(-2).flatMap((h) => [
      { role: "user" as const, content: h.question },
      { role: "assistant" as const, content: h.answer },
    ]);

    startTransition(async () => {
      const res = await askValidatorInspectorAction({
        type,
        question: q,
        recentTurns,
      });
      if (!res.ok || !res.answer) {
        toast.error(res.error ?? "Gagal memuat penjelasan cakupan modul.");
        return;
      }
      setCoverageHistory((prev) => [...prev, { question: q, answer: res.answer! }]);
      setCoverageInput("");
    });
  };

  const tutorItemsBadge =
    type === "materi" ? "Butir 22–27" : "Butir 22–26";

  return (
    <section
      aria-label="Asisten Audit Validator CHEM Inspector"
      className="overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-accent/60 via-card to-card shadow-sm"
    >
      {/* Header CHEM Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="relative size-11 shrink-0 overflow-hidden rounded-2xl border border-primary/25 bg-white shadow-xs">
            <Image
              src="/chem-avatar.png"
              alt="CHEM Inspector"
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-foreground">
                CHEM Inspector
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                <Sparkles className="size-3" />
                Asisten Audit{" "}
                {type === "materi" ? "Ahli Materi" : "Ahli Media"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Uji langsung respons Tutor Siswa ({tutorItemsBadge}), cek peta
              cakupan kurikulum, atau susun draf saran revisi dari skor Anda.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/60 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-900">
          <ShieldAlert className="size-3.5 text-emerald-700" />
          Independen: AI tidak mengisi/mengubah skor 1–4
        </span>
      </div>

      {/* Tab Navigasi 3 Fungsi Validator */}
      <div className="grid grid-cols-1 gap-1.5 border-b border-border/70 bg-muted/40 p-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTab("sandbox-tutor")}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
            activeTab === "sandbox-tutor"
              ? "bg-card text-primary shadow-xs ring-1 ring-primary/20"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <FlaskConical className="size-3.5" />
          Uji Tutor Siswa ({tutorItemsBadge})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("catatan-revisi")}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
            activeTab === "catatan-revisi"
              ? "bg-card text-primary shadow-xs ring-1 ring-primary/20"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <FilePenLine className="size-3.5" />
          Susun Catatan Revisi
          {lowItems.length > 0 && (
            <span className="rounded-full bg-amber-500 px-1.5 py-0.2 font-mono text-[10px] font-bold text-white">
              {lowItems.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("cakupan-modul")}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
            activeTab === "cakupan-modul"
              ? "bg-card text-primary shadow-xs ring-1 ring-primary/20"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Compass className="size-3.5" />
          Peta Cakupan Modul
        </button>
      </div>

      {/* Isi Tab */}
      <div className="p-5">
        {activeTab === "sandbox-tutor" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Klik skenario uji di bawah atau ketik soal jebakan sendiri untuk
                memverifikasi kebenaran konsep kimia, langkah hitungan, dan
                keterbacaan rumus Tutor Siswa sebelum menilai{" "}
                <strong className="text-foreground">{tutorItemsBadge}</strong>.
              </p>
              <span className="rounded-lg bg-accent px-2.5 py-1 text-[11px] font-semibold text-primary">
                Mode Sandbox (tidak tercatat ke data siswa)
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {TUTOR_STRESS_TEST_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    setTutorContext(sc.pageContext);
                    setTutorQuestion(sc.question);
                    runTutorStressTest(sc.pageContext, sc.question);
                  }}
                  className="group flex flex-col justify-between gap-1.5 rounded-xl border border-border bg-card p-3.5 text-left transition-all hover:border-primary/45 hover:bg-accent/35 disabled:opacity-60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-foreground group-hover:text-primary">
                      {sc.label}
                    </span>
                    <span className="text-[11px] font-semibold text-primary">
                      Uji →
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {sc.auditTarget}
                  </p>
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Uji respons tutor siswa"
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <Textarea
                  rows={2}
                  value={tutorQuestion}
                  onChange={(e) => setTutorQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      if (tutorQuestion.trim().length >= 4) {
                        runTutorStressTest(tutorContext, tutorQuestion);
                      }
                    }
                  }}
                  maxLength={600}
                  disabled={isPending}
                  placeholder="Atau ketik pertanyaan kimia/skenario uji kustom untuk melihat respons nyata Tanya CHEM ke siswa..."
                  className="min-h-[50px] resize-none rounded-xl bg-background text-sm"
                />
              </div>
              <Button
                type="button"
                onClick={() => runTutorStressTest(tutorContext, tutorQuestion)}
                disabled={isPending || tutorQuestion.trim().length < 4}
                className="h-11 shrink-0 gap-2 rounded-xl px-4 text-xs font-semibold"
              >
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Bot className="size-4" />
                )}
                Uji Respons Tutor
              </Button>
            </div>

            {isPending && (
              <div className="flex items-center gap-2.5 rounded-xl border border-primary/25 bg-accent/40 px-4 py-3 text-xs font-medium text-primary">
                <Loader2 className="size-4 animate-spin" />
                <span>Menjalankan mesin Tanya CHEM pada mode sandbox validator...</span>
              </div>
            )}

            {tutorResult && !isPending && (
              <div className="space-y-2.5 rounded-2xl border border-border bg-card p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2 text-xs">
                  <span className="font-semibold text-primary">
                    Respons Live Tutor Siswa ({tutorResult.context})
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Input: &ldquo;{tutorResult.question.slice(0, 75)}
                    {tutorResult.question.length > 75 ? "..." : ""}&rdquo;
                  </span>
                </div>
                <ChemMessageRenderer content={tutorResult.answer} />
              </div>
            )}
          </div>
        )}

        {activeTab === "catatan-revisi" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5">
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-foreground">
                   Terdeteksi dari lembar skor Anda ({filledCount}/{totalItems}{" "}
                  butir dinilai):
                </p>
                <p className="text-muted-foreground">
                  <strong className="text-amber-700">
                    {lowItems.length} butir skor ≤ 2
                  </strong>{" "}
                  (prioritas revisi) ·{" "}
                  <strong className="text-primary">
                    {moderateItems.length} butir skor 3
                  </strong>{" "}
                  (ruang penyempurnaan)
                </p>
              </div>
              <Button
                type="button"
                onClick={handleGenerateRevisionDraft}
                disabled={isPending}
                className="h-10 gap-2 rounded-xl px-4 text-xs font-semibold shadow-xs"
              >
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                Susun Draf Catatan Revisi
              </Button>
            </div>

            {lowItems.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {lowItems.map((it) => (
                  <span
                    key={it.no}
                    className="rounded-lg border border-amber-300/70 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-950"
                  >
                    Butir {it.no} ({it.aspect}): Skor {it.score}
                  </span>
                ))}
              </div>
            )}

            {revisionDraft && (
              <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
                  <span className="text-xs font-bold text-primary">
                    Draf Catatan &amp; Saran Perbaikan (Dapat Diedit)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {existingComment.trim().length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          onApplyRevisionDraft(revisionDraft, "append");
                          setAppliedOnce(true);
                          toast.success(
                            "Draf ditambahkan ke bagian bawah kolom Catatan & Saran Perbaikan."
                          );
                        }}
                        className="h-8 gap-1.5 rounded-lg text-xs"
                      >
                        <ClipboardPaste className="size-3.5" />
                        Tambahkan ke Catatan
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        onApplyRevisionDraft(revisionDraft, "replace");
                        setAppliedOnce(true);
                        toast.success(
                          "Draf ditempel ke kolom Catatan & Saran Perbaikan. Silakan tinjau sebelum menyimpan."
                        );
                      }}
                      className="h-8 gap-1.5 rounded-lg text-xs"
                    >
                      {appliedOnce ? (
                        <>
                          <Check className="size-3.5" />
                          Ditempel ke Kolom Catatan
                        </>
                      ) : (
                        <>
                          <ClipboardPaste className="size-3.5" />
                          Gunakan sebagai Catatan
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                <Textarea
                  rows={5}
                  value={revisionDraft}
                  onChange={(e) => setRevisionDraft(e.target.value)}
                  className="rounded-xl bg-background text-sm leading-relaxed"
                />
              </div>
            )}
          </div>
        )}

        {activeTab === "cakupan-modul" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {VALIDATOR_COVERAGE_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={isPending}
                  onClick={() => runCoverageQuestion(item.question)}
                  className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/45 hover:bg-accent/40 hover:text-primary disabled:opacity-60"
                >
                  {item.label} →
                </button>
              ))}
            </div>

            {coverageHistory.length > 0 && (
              <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
                {coverageHistory.map((turn, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-2xl border border-border bg-card p-4 shadow-xs"
                  >
                    <p className="text-xs font-bold text-primary">
                      Pertanyaan: {turn.question}
                    </p>
                    <ChemMessageRenderer content={turn.answer} />
                  </div>
                ))}
              </div>
            )}

            {isPending && (
              <div className="flex items-center gap-2.5 rounded-xl border border-primary/25 bg-accent/40 px-4 py-3 text-xs font-medium text-primary">
                <Loader2 className="size-4 animate-spin" />
                <span>Memeriksa peta cakupan kurikulum dan struktur modul...</span>
              </div>
            )}

            <div
              role="group"
              aria-label="Tanya peta cakupan modul"
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <Textarea
                  rows={2}
                  value={coverageInput}
                  onChange={(e) => setCoverageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      if (coverageInput.trim().length >= 4) {
                        runCoverageQuestion(coverageInput);
                      }
                    }
                  }}
                  maxLength={700}
                  disabled={isPending}
                  placeholder="Tanyakan letak indikator, fitur LKPD, atau spesifikasi teknis media e-modul..."
                  className="min-h-[50px] resize-none rounded-xl bg-background text-sm"
                />
              </div>
              <Button
                type="button"
                onClick={() => runCoverageQuestion(coverageInput)}
                disabled={isPending || coverageInput.trim().length < 4}
                className="h-11 shrink-0 gap-2 rounded-xl px-4 text-xs font-semibold"
              >
                <Send className="size-3.5" />
                Tanya Cakupan
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
