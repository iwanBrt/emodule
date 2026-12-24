"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Calculator,
  Eye,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { ChemInspectorPanel } from "@/components/instruments/chem-inspector-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveValidationAction } from "@/lib/instruments/actions";
import { draftValidatorRevisionNotesAction } from "@/lib/instruments/ai-validator";
import {
  VALIDASI_MATERI_ITEMS,
  VALIDASI_MEDIA_ITEMS,
} from "@/lib/instruments/items";

const SCALE_VALUES = [
  { value: 4, title: "Sangat Baik" },
  { value: 3, title: "Baik" },
  { value: 2, title: "Kurang Baik" },
  { value: 1, title: "Tidak Baik" },
] as const;

const INSPECTION_LINKS = [
  { label: "Sampul & Alur Modul", href: "/" },
  { label: "Capaian & Tujuan (CP/TP)", href: "/tujuan" },
  { label: "Peta Konsep", href: "/peta-konsep" },
  { label: "4 Submateri & Tanya CHEM", href: "/materi/konsep-dasar" },
  { label: "LKPD 2 (Kc & Kp)", href: "/lkpd/2" },
  { label: "Kuis Interaktif & Suara", href: "/kuis" },
] as const;

function getFeasibilityCategory(pctNum: number, filledCount: number) {
  if (filledCount === 0) return { label: "Belum Dinilai", tone: "bg-muted text-muted-foreground" };
  if (pctNum >= 81.25)
    return { label: "Sangat Valid / Sangat Layak", tone: "bg-emerald-100 text-emerald-800" };
  if (pctNum >= 62.5)
    return { label: "Valid / Layak", tone: "bg-accent text-primary" };
  if (pctNum >= 43.75)
    return { label: "Kurang Valid", tone: "bg-amber-100 text-amber-900" };
  return { label: "Tidak Valid", tone: "bg-rose-100 text-rose-900" };
}

interface ValidasiFormProps {
  type: "materi" | "media";
  readOnlyPreview?: boolean;
  initialScores: Record<number, number>;
  initialSummary: {
    validatorName: string;
    validatorNip: string;
    validatedAt: string;
    comment: string;
    verdict: "tanpa_revisi" | "revisi" | "belum_layak";
  };
}

export function ValidasiForm({
  type,
  readOnlyPreview = false,
  initialScores,
  initialSummary,
}: ValidasiFormProps) {
  const items =
    type === "materi" ? VALIDASI_MATERI_ITEMS : VALIDASI_MEDIA_ITEMS;
  const maxScore = items.length * 4;

  const [scores, setScores] = useState<Record<number, number>>(initialScores);
  const [validatorName, setValidatorName] = useState(
    initialSummary.validatorName
  );
  const [validatorNip, setValidatorNip] = useState(initialSummary.validatorNip);
  const [validatedAt, setValidatedAt] = useState(initialSummary.validatedAt);
  const [comment, setComment] = useState(initialSummary.comment);
  const [verdict, setVerdict] = useState<
    "tanpa_revisi" | "revisi" | "belum_layak"
  >(initialSummary.verdict);
  const [isPending, startTransition] = useTransition();
  const [isDraftingNote, startDraftTransition] = useTransition();

  const filled = Object.keys(scores).length;
  const fillPct =
    items.length > 0 ? Math.round((filled / items.length) * 100) : 0;
  const totalScore = Object.values(scores).reduce((acc, v) => acc + v, 0);
  const pctNum = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
  const pct = pctNum.toFixed(2);
  const feasibility = getFeasibilityCategory(pctNum, filled);

  const scaleColor: Record<number, string> = {
    4: "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/30",
    3: "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/30",
    2: "border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/30",
    1: "border-destructive bg-destructive text-white shadow-sm shadow-destructive/30",
  };

  const sectionClass =
    "space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnlyPreview) {
      toast.info("Mode pratinjau admin tidak menyimpan lembar validasi.");
      return;
    }

    startTransition(async () => {
      const res = await saveValidationAction({
        type,
        scores,
        validatorName,
        validatorNip,
        validatedAt,
        comment,
        verdict,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan lembar validasi.");
        return;
      }
      toast.success("Lembar validasi berhasil disimpan.");
    });
  };

  const handleQuickDraftComment = () => {
    if (filled === 0) {
      toast.info(
        "Berikan skor pada minimal beberapa butir terlebih dahulu agar saran revisi sesuai penilaian Anda."
      );
      return;
    }
    startDraftTransition(async () => {
      const res = await draftValidatorRevisionNotesAction({
        type,
        verdict,
        scores,
        existingComment: comment,
      });
      if (!res.ok || !res.draft) {
        toast.error(res.error ?? "Gagal menyusun draf catatan revisi.");
        return;
      }
      setComment(res.draft);
      toast.success(
        "Draf catatan revisi berhasil disusun dari skor Anda. Silakan tinjau atau sunting sebelum menyimpan."
      );
    });
  };

  const handleApplyRevisionDraft = (
    draft: string,
    mode: "replace" | "append"
  ) => {
    setComment((prev) => {
      if (mode === "append" && prev.trim().length > 0) {
        return `${prev.trim()}\n\n${draft.trim()}`;
      }
      return draft.trim();
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
    >
      {/* Kolom Kiri: Form Instrumen */}
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <p>
            <strong>TODO-KONTEN:</strong> Sebelum validasi resmi, pastikan
            redaksi butir pada{" "}
            <code className="font-mono text-xs">
              src/lib/instruments/items.ts
            </code>{" "}
            disalin persis dari Lampiran 5–6 proposal.
          </p>
        </div>

        {/* Asisten AI Validator: CHEM Inspector */}
        <ChemInspectorPanel
          type={type}
          scores={scores}
          verdict={verdict}
          existingComment={comment}
          onApplyRevisionDraft={handleApplyRevisionDraft}
        />

        {/* 1. Identitas Validator */}
        <section className={sectionClass}>
          <h2 className="flex items-center gap-2.5 text-base font-bold text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs text-primary-foreground">
              1
            </span>
            Identitas Validator (
            {type === "materi" ? "Ahli Materi" : "Ahli Media"})
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="val-name">Nama Lengkap &amp; Gelar</Label>
              <Input
                id="val-name"
                value={validatorName}
                onChange={(e) => setValidatorName(e.target.value)}
                placeholder="Nama validator"
                required
                className="h-11 rounded-xl text-base"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="val-nip">NIP / NIDN</Label>
              <Input
                id="val-nip"
                value={validatorNip}
                onChange={(e) => setValidatorNip(e.target.value)}
                placeholder="NIP / NIDN"
                className="h-11 rounded-xl text-base"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="val-date">Tanggal Validasi</Label>
              <Input
                id="val-date"
                type="date"
                value={validatedAt}
                onChange={(e) => setValidatedAt(e.target.value)}
                className="h-11 rounded-xl text-base"
              />
            </div>
          </div>
        </section>

        {/* 2. Daftar Butir Penilaian */}
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-base font-bold text-foreground">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs text-primary-foreground">
                2
              </span>
              Instrumen Penilaian ({items.length} Butir)
            </h2>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
                4 Sangat Baik
              </span>
              <span className="rounded-full bg-accent px-2.5 py-1 text-primary">
                3 Baik
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">
                2 Kurang Baik
              </span>
              <span className="rounded-full bg-red-100 px-2.5 py-1 text-red-800">
                1 Tidak Baik
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.no}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center sm:gap-6 ${
                  scores[item.no]
                    ? "border-primary/30 bg-accent/40"
                    : "border-border bg-background"
                }`}
              >
                <div className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs font-semibold text-muted-foreground">
                    {item.no}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                      {item.aspect}
                    </p>
                    <p className="text-sm leading-relaxed text-foreground">
                      {item.statement}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 gap-1.5 pl-10 sm:pl-0">
                  {SCALE_VALUES.map((opt) => {
                    const active = scores[item.no] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        title={opt.title}
                        aria-pressed={active}
                        onClick={() =>
                          setScores((prev) => ({
                            ...prev,
                            [item.no]: opt.value,
                          }))
                        }
                        className={`size-10 rounded-xl border font-mono text-sm font-semibold transition-all ${
                          active
                            ? `${scaleColor[opt.value]} scale-105`
                            : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        }`}
                      >
                        {opt.value}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Kesimpulan & Komentar */}
        <section className={sectionClass}>
          <h2 className="flex items-center gap-2.5 text-base font-bold text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs text-primary-foreground">
              3
            </span>
            Keputusan Kelayakan &amp; Saran Revisi
          </h2>

          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                { value: "tanpa_revisi", label: "Layak tanpa revisi" },
                { value: "revisi", label: "Layak dengan revisi" },
                { value: "belum_layak", label: "Belum layak" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setVerdict(opt.value)}
                className={`h-11 rounded-xl border px-3 text-sm font-semibold transition-all ${
                  verdict === opt.value
                    ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-accent"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="val-comment">Catatan &amp; Saran Perbaikan</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isDraftingNote}
                onClick={handleQuickDraftComment}
                className="h-8 gap-1.5 rounded-xl border-primary/35 bg-accent/40 text-xs font-semibold text-primary hover:bg-accent"
              >
                {isDraftingNote ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Sparkles className="size-3.5" />
                )}
                {isDraftingNote
                  ? "Menyusun Catatan..."
                  : "Bantu Susun Catatan dari Skor Rendah"}
              </Button>
            </div>
            <Textarea
              id="val-comment"
              rows={5}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tuliskan catatan, koreksi konsep/media, atau saran revisi..."
              className="rounded-xl text-base"
            />
          </div>
        </section>
      </div>

      {/* Kolom Kanan Sticky: Kalkulator Kelayakan & Pintasan Inspeksi */}
      <aside className="space-y-4 xl:sticky xl:top-24">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-md">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Calculator className="size-4 text-primary" />
              Ringkasan Skor Ahli
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${feasibility.tone}`}
            >
              {feasibility.label}
            </span>
          </div>

          <div className="flex items-baseline justify-between border-y border-border/70 py-3">
            <div>
              <p className="text-3xl font-bold tracking-tight text-primary">
                {pct}%
              </p>
              <p className="text-xs text-muted-foreground">
                Skor {totalScore} dari {maxScore}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-lg font-bold text-foreground">
                {filled}/{items.length}
              </p>
              <p className="text-xs text-muted-foreground">butir terisi</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${fillPct}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Kelengkapan pengisian: <strong>{fillPct}%</strong>
            </p>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isPending || readOnlyPreview}
            className="h-11 w-full gap-2 rounded-xl text-sm font-semibold shadow-md shadow-primary/25"
          >
            <Save className="size-4" />
            {isPending
              ? "Menyimpan..."
              : readOnlyPreview
                ? "Mode Pratinjau Admin"
                : "Simpan Lembar Validasi"}
          </Button>
        </div>

        <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-primary">
            <Eye className="size-4" />
            <p className="text-xs font-bold uppercase tracking-wider text-foreground">
              Pintasan Inspeksi Produk
            </p>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Buka komponen e-modul berikut untuk memeriksa kesesuaian isi/media
            sebelum memberi skor:
          </p>
          <ul className="space-y-1.5 text-xs">
            {INSPECTION_LINKS.map((lnk) => (
              <li key={lnk.href}>
                <Link
                  href={lnk.href}
                  prefetch={false}
                  className="flex items-center justify-between rounded-xl border border-border/70 bg-background/70 px-3 py-2 font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/50 hover:text-primary"
                >
                  <span>{lnk.label}</span>
                  <ArrowUpRight className="size-3.5 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </form>
  );
}
