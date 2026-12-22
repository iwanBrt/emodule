"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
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
        toast.success("Prompt CHEM beserta konteks submateri disalin.");
        setTimeout(() => setCopied(false), 3000);
      } catch {
        toast.info("Salin teks prompt di bawah secara manual.");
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
      toast.error("Tidak dapat menyalin otomatis. Salin teks secara manual.");
    }
  };

  return (
    <div className="flex flex-col gap-3 border-y border-border py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-foreground">Tanya CHEM</p>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Pendamping belajar untuk memahami langkah konsep dan hitungan (bukan
          pengganti materi).
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 shrink-0 px-4 text-sm font-medium"
            />
          }
        >
          {TANYA_CHEM_BUTTON_TEXT}
        </DialogTrigger>

        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              Tanya CHEM
            </DialogTitle>
            <DialogDescription className="text-sm">
              Konteks: <strong className="text-foreground">{pageContext}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-1">
            <div className="flex border-b border-border text-sm">
              <button
                type="button"
                onClick={() => {
                  setMode("gemini-link");
                  setResult(null);
                }}
                className={`-mb-px flex-1 border-b-2 py-2 transition-colors ${
                  mode === "gemini-link"
                    ? "border-foreground font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Gemini Link (Default)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("mock");
                  setResult(null);
                }}
                className={`-mb-px flex-1 border-b-2 py-2 transition-colors ${
                  mode === "mock"
                    ? "border-foreground font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Mode Mock (Lokal)
              </button>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="chem-question" className="text-sm font-medium">
                Pertanyaan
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
              className="h-10 w-full text-sm font-medium"
            >
              {mode === "gemini-link"
                ? "Salin Prompt & Siapkan Tautan Gemini"
                : "Tampilkan Panduan Mock"}
            </Button>

            {result && result.mode === "gemini-link" && (
              <div className="space-y-3 border-t border-border pt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-foreground">
                    Prompt siap ditempel di Gemini
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyAgain}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {copied ? "Tersalin" : "Salin ulang"}
                  </button>
                </div>
                <pre className="max-h-36 overflow-auto whitespace-pre-wrap rounded-md border border-border bg-muted/40 p-2.5 font-mono text-xs text-foreground/90">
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
                  className="h-10 w-full gap-1.5 text-sm font-medium"
                >
                  <span>Buka Aplikasi Gemini</span>
                  <ExternalLink className="size-3.5" />
                </Button>
              </div>
            )}

            {result && result.mode === "mock" && result.mockAnswer && (
              <div className="space-y-1.5 border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Respons simulasi (Mock CHEM)
                </p>
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground">
                  {result.mockAnswer}
                </pre>
              </div>
            )}

            <p className="text-xs leading-relaxed text-muted-foreground">
              AI dapat keliru. Jangan masukkan data pribadi, dan selalu cocokkan
              hasil dengan materi modul atau tanyakan kepada guru.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
