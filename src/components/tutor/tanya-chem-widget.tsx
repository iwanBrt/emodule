"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  FlaskConical,
  Info,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getTutorProvider } from "@/lib/tutor/adapters";
import {
  TANYA_CHEM_BUTTON_TEXT,
  type TutorAdapterMode,
  type TutorResponse,
} from "@/lib/tutor/types";

interface TanyaChemWidgetProps {
  pageContext: string;
  defaultQuestion?: string;
}

export function TanyaChemWidget({
  pageContext,
  defaultQuestion = "",
}: TanyaChemWidgetProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<TutorAdapterMode>("gemini-link");
  const [question, setQuestion] = useState(defaultQuestion);
  const [result, setResult] = useState<TutorResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handlePrepare = async () => {
    if (question.trim().length < 3) {
      toast.error("Tuliskan pertanyaanmu terlebih dahulu (minimal 3 karakter).");
      return;
    }

    const provider = getTutorProvider(mode);
    const prepared = provider.prepare({ pageContext, question });
    setResult(prepared);

    if (mode === "gemini-link") {
      try {
        await navigator.clipboard.writeText(prepared.preparedPrompt);
        setCopied(true);
        toast.success(
          "Prompt CHEM beserta konteks submateri berhasil disalin ke clipboard."
        );
        setTimeout(() => setCopied(false), 3000);
      } catch {
        toast.info(
          "Salin teks prompt di bawah secara manual lalu tempel di aplikasi Gemini."
        );
      }
    }
  };

  const handleCopyAgain = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.preparedPrompt);
      setCopied(true);
      toast.success("Prompt CHEM disalin.");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Tidak dapat menyalin otomatis. Blok teks lalu salin manual.");
    }
  };

  return (
    <div className="rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-secondary/50 to-card p-4 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Sparkles className="size-5" />
          </span>
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-foreground">
              Pendamping Belajar CHEM
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Fitur pendukung untuk membantu memahami langkah konsep dan
              hitungan kesetimbangan kimia (bukan pengganti materi).
            </p>
          </div>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button
                type="button"
                size="lg"
                className="h-11 shrink-0 gap-2 px-4 text-sm font-semibold"
              />
            }
          >
            <FlaskConical className="size-4" />
            <span>{TANYA_CHEM_BUTTON_TEXT}</span>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="size-5 text-primary" />
                <span>Tanya CHEM — Tutor Kesetimbangan Kimia</span>
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed">
                Konteks aktif:{" "}
                <strong className="text-foreground">{pageContext}</strong>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-1">
              {/* Pilihan adapter: gemini-link (default) atau mock */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Mode Adapter
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("gemini-link");
                      setResult(null);
                    }}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      mode === "gemini-link"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <p className="font-semibold">Gemini Link (Default)</p>
                    <p className="mt-0.5 text-[11px] opacity-85">
                      Salin prompt CHEM &amp; buka Gemini
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("mock");
                      setResult(null);
                    }}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      mode === "mock"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <p className="font-semibold">Mode Mock (Lokal)</p>
                    <p className="mt-0.5 text-[11px] opacity-85">
                      Simulasi kerangka jawaban CHEM
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="chem-question" className="text-sm font-medium">
                  Pertanyaanmu tentang Kesetimbangan Kimia
                </Label>
                <Textarea
                  id="chem-question"
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Contoh: Mengapa zat padat (s) tidak dimasukkan ke dalam persamaan Kc?"
                  className="text-base"
                />
              </div>

              <Button
                type="button"
                size="lg"
                onClick={handlePrepare}
                className="h-11 w-full text-sm font-semibold"
              >
                {mode === "gemini-link"
                  ? "Salin Prompt CHEM & Siapkan Tautan Gemini"
                  : "Tampilkan Panduan Mock CHEM"}
              </Button>

              {result && result.mode === "gemini-link" && (
                <div className="space-y-3 rounded-xl border border-primary/20 bg-secondary/35 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground">
                      Prompt Siap Tempel di Gemini
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={handleCopyAgain}
                      className="gap-1"
                    >
                      {copied ? (
                        <Check className="size-3.5 text-primary" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      <span>{copied ? "Tersalin" : "Salin Ulang"}</span>
                    </Button>
                  </div>
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-card p-2.5 font-mono text-xs text-foreground/90">
                    {result.preparedPrompt}
                  </pre>
                  <Button
                    render={
                      <a
                        href={result.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                    size="lg"
                    className="h-11 w-full gap-2 text-sm font-semibold"
                  >
                    <ExternalLink className="size-4" />
                    <span>Buka Aplikasi Gemini</span>
                  </Button>
                </div>
              )}

              {result && result.mode === "mock" && result.mockAnswer && (
                <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3.5">
                  <p className="text-xs font-semibold text-primary">
                    Respons Simulasi (Mock CHEM)
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground">
                    {result.mockAnswer}
                  </pre>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-lg bg-muted/60 p-2.5 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                <p className="leading-relaxed">
                  AI dapat membuat kekeliruan. Jangan masukkan data pribadi, dan
                  selalu cocokkan hasil dengan materi modul atau tanyakan kepada
                  guru.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
