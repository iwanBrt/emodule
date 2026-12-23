"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import {
  Check,
  Copy,
  ExternalLink,
  Flag,
  History,
  Loader2,
  MessageSquarePlus,
  MessagesSquare,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  X,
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
import { Textarea } from "@/components/ui/textarea";
import {
  askChemAction,
  getChemStatusAction,
  reportChemAnswerAction,
  type ChemLogEntry,
} from "@/lib/tutor/actions";
import { getTutorProvider } from "@/lib/tutor/adapters";
import type { QuotaStatus } from "@/lib/tutor/rate-limit";
import {
  cleanSessionPreviewTitle,
  createChemSessionId,
  groupLogsIntoSessions,
  type ChemChatSession,
} from "@/lib/tutor/sessions";
import { TANYA_CHEM_BUTTON_TEXT, type TutorResponse } from "@/lib/tutor/types";
import { ChemMessageRenderer } from "./chem-message-renderer";

interface TanyaChemWidgetProps {
  pageContext: string;
  defaultQuestion?: string;
  variant?: "full" | "floating";
}

function getStarterPrompts(context: string): string[] {
  const lower = (context ?? "").toLowerCase();
  if (lower.includes("kp")) {
    return [
      "Bagaimana langkah menghitung Kp dari tekanan parsial gas?",
      "Bagaimana cara menentukan nilai Δn pada rumus Kp = Kc(RT)^Δn?",
      "Kapan nilai Kp sama dengan nilai Kc?",
    ];
  }
  if (lower.includes("kc") || lower.includes("lkpd 2")) {
    return [
      "Mengapa zat padat (s) dan cairan murni (l) tidak masuk ke rumus Kc?",
      "Bagaimana urutan langkah menghitung Kc dari konsentrasi setimbang?",
      "Apa arti nilai Kc yang jauh lebih besar dari 1?",
    ];
  }
  if (lower.includes("pergeseran") || lower.includes("chatelier")) {
    return [
      "Apa pengaruh kenaikan suhu pada reaksi eksoterm?",
      "Mengapa katalis tidak menggeser posisi kesetimbangan?",
      "Bagaimana penerapan asas Le Chatelier pada proses Haber-Bosch?",
    ];
  }
  return [
    "Mengapa kesetimbangan kimia disebut kesetimbangan dinamis?",
    "Apa perbedaan reaksi reversibel dan irreversibel?",
    "Mengapa kesetimbangan kimia harus terjadi dalam sistem tertutup?",
  ];
}

function formatHistoryDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function TanyaChemWidget({
  pageContext,
  defaultQuestion = "",
  variant = "full",
}: TanyaChemWidgetProps) {
  const [open, setOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [mobileView, setMobileView] = useState<"chat" | "history" | "external">(
    "chat"
  );
  const [desktopMode, setDesktopMode] = useState<"live" | "external">("live");
  const [question, setQuestion] = useState(defaultQuestion);

  // Daftar sesi percakapan (tiap sesi berisi array messages kronologis)
  const [sessions, setSessions] = useState<ChemChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>(() =>
    createChemSessionId()
  );

  const [historyScope, setHistoryScope] = useState<"all" | "page">("all");
  const [historyQuery, setHistoryQuery] = useState("");

  const [quota, setQuota] = useState<QuotaStatus | null>(null);
  const [aiConfigured, setAiConfigured] = useState(true);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [copiedAnswerId, setCopiedAnswerId] = useState<string | null>(null);

  const [externalResult, setExternalResult] = useState<TutorResponse | null>(
    null
  );
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [isPending, startTransition] = useTransition();
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const safeSessions = useMemo(
    () => (Array.isArray(sessions) ? sessions : []),
    [sessions]
  );

  const normalizedPage = (pageContext ?? "Umum").trim().slice(0, 115);
  const starterPrompts = useMemo(
    () => getStarterPrompts(pageContext ?? ""),
    [pageContext]
  );

  const activeSession = useMemo(
    () =>
      safeSessions.find((s) => s.sessionId === activeSessionId) ?? null,
    [safeSessions, activeSessionId]
  );

  const activeMessages = useMemo(
    () =>
      Array.isArray(activeSession?.messages) ? activeSession.messages : [],
    [activeSession]
  );

  const loadSessionStatus = (initialMobileTab?: "chat" | "history") => {
    setLoadingStatus(true);
    getChemStatusAction()
      .then((status) => {
        // Fallback aman bila respons masih berformat flat logs selama HMR
        let loadedSessions: ChemChatSession[] = [];
        if (Array.isArray(status?.sessions)) {
          loadedSessions = status.sessions;
        } else if (Array.isArray(status?.historyLogs)) {
          loadedSessions = groupLogsIntoSessions(
            status.historyLogs.map((l) => ({
              id: l.id,
              page_slug: l.pageSlug,
              question: l.question,
              answer: l.answer,
              reported: l.reported,
              created_at: l.createdAt,
            }))
          );
        }

        setAiConfigured(Boolean(status?.aiConfigured ?? true));
        if (status?.quota) {
          setQuota(status.quota);
        }
        setSessions(loadedSessions);

        // Jika ada sesi terbaru pada halaman ini, buka sesi tersebut; jika belum ada, siapkan ID sesi baru
        const latestPageSession = loadedSessions.find(
          (s) => s.pageSlug === normalizedPage
        );
        if (latestPageSession) {
          setActiveSessionId(latestPageSession.sessionId);
        } else {
          setActiveSessionId(createChemSessionId());
        }

        if (status && !status.aiConfigured) {
          setDesktopMode("external");
          setMobileView("external");
        } else if (initialMobileTab) {
          setMobileView(initialMobileTab);
        }
      })
      .catch(() => {
        toast.error("Gagal memuat sesi & kuota Tanya CHEM.");
      })
      .finally(() => {
        setLoadingStatus(false);
      });
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      loadSessionStatus("chat");
    }
  };

  const openDirectlyToChat = () => {
    setOpen(true);
    setDesktopMode("live");
    loadSessionStatus("chat");
  };

  const openDirectlyToHistory = () => {
    setOpen(true);
    setDesktopMode("live");
    loadSessionStatus("history");
  };

  const activeMessageCount = activeMessages.length;

  useEffect(() => {
    if (open && desktopMode === "live" && mobileView === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeMessageCount, isPending, open, desktopMode, mobileView]);

  const filteredSessions = useMemo(() => {
    const q = (historyQuery ?? "").trim().toLowerCase();
    return safeSessions.filter((sess) => {
      if (historyScope === "page" && sess.pageSlug !== normalizedPage) {
        return false;
      }
      if (!q) return true;
      const inTitle = (sess.title ?? "").toLowerCase().includes(q);
      const inPage = (sess.pageSlug ?? "").toLowerCase().includes(q);
      const inMsgs = (Array.isArray(sess.messages) ? sess.messages : []).some(
        (m) =>
          (m.question ?? "").toLowerCase().includes(q) ||
          (m.answer ?? "").toLowerCase().includes(q)
      );
      return inTitle || inPage || inMsgs;
    });
  }, [safeSessions, historyScope, historyQuery, normalizedPage]);

  const thisPageSessionCount = useMemo(
    () => safeSessions.filter((s) => s.pageSlug === normalizedPage).length,
    [safeSessions, normalizedPage]
  );

  const handleStartNewSession = () => {
    setActiveSessionId(createChemSessionId());
    setDesktopMode("live");
    setMobileView("chat");
  };

  const handleSelectSession = (sess: ChemChatSession) => {
    setActiveSessionId(sess.sessionId);
    setDesktopMode("live");
    setMobileView("chat");
  };

  const handleSendLive = (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = (question ?? "").trim();
    if (q.length < 3) {
      toast.error("Tuliskan pertanyaan minimal 3 karakter.");
      return;
    }
    if (quota && quota.quotaRemaining <= 0) {
      toast.error("Kuota pertanyaan kamu sudah habis.");
      return;
    }

    const currentSessionId = activeSessionId || createChemSessionId();
    const targetContext = activeSession?.pageSlug ?? normalizedPage;

    // Kirim hingga 3 giliran terakhir dalam sesi ini agar AI memahami konteks percakapan
    const recentTurns = activeMessages.slice(-3).flatMap((entry) => [
      { role: "user" as const, content: entry.question },
      { role: "assistant" as const, content: entry.answer },
    ]);

    startTransition(async () => {
      const res = await askChemAction({
        sessionId: currentSessionId,
        pageContext: targetContext,
        question: q,
        recentTurns,
      });

      if (res.quota) {
        setQuota(res.quota);
      }

      if (!res.ok || !res.entry) {
        toast.error(res.error ?? "Gagal mendapatkan respons Tanya CHEM.");
        return;
      }

      const created = res.entry;
      setActiveSessionId(created.sessionId);

      setSessions((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        const existingIdx = list.findIndex(
          (s) => s.sessionId === created.sessionId
        );

        if (existingIdx >= 0) {
          const target = list[existingIdx];
          const nextMsgs = [
            ...(Array.isArray(target.messages) ? target.messages : []),
            created,
          ];
          const updatedSession: ChemChatSession = {
            ...target,
            updatedAt: created.createdAt,
            messages: nextMsgs,
          };
          return [
            updatedSession,
            ...list.filter((_, idx) => idx !== existingIdx),
          ];
        }

        const newSession: ChemChatSession = {
          sessionId: created.sessionId,
          title:
            cleanSessionPreviewTitle(created.question) || "Sesi Diskusi Kimia",
          pageSlug: created.pageSlug,
          startedAt: created.createdAt,
          updatedAt: created.createdAt,
          messages: [created],
        };
        return [newSession, ...list];
      });

      setQuestion("");
    });
  };

  const handleCopyAnswer = async (entry: ChemLogEntry) => {
    try {
      await navigator.clipboard.writeText(entry.answer);
      setCopiedAnswerId(entry.id);
      toast.success("Penjelasan CHEM disalin.");
      setTimeout(() => setCopiedAnswerId(null), 2000);
    } catch {
      toast.error("Gagal menyalin teks.");
    }
  };

  const handleReport = async (logId: string) => {
    const res = await reportChemAnswerAction(logId);
    if (!res.ok) {
      toast.error(res.error ?? "Gagal menandai jawaban.");
      return;
    }
    setSessions((prev) =>
      (Array.isArray(prev) ? prev : []).map((sess) => ({
        ...sess,
        messages: (Array.isArray(sess.messages) ? sess.messages : []).map((m) =>
          m.id === logId ? { ...m, reported: true } : m
        ),
      }))
    );
    toast.success(
      "Terima kasih. Jawaban ini ditandai untuk ditinjau peneliti/guru."
    );
  };

  const handlePrepareExternal = async () => {
    const q = (question ?? "").trim();
    if (q.length < 3) {
      toast.error("Tuliskan pertanyaanmu terlebih dahulu (minimal 3 karakter).");
      return;
    }
    const provider = getTutorProvider("gemini-link");
    const prepared = provider.prepare({ pageContext, question: q });
    setExternalResult(prepared);
    try {
      await navigator.clipboard.writeText(prepared.preparedPrompt);
      setCopiedPrompt(true);
      toast.success("Prompt CHEM beserta konteks submateri disalin.");
      setTimeout(() => setCopiedPrompt(false), 3000);
    } catch {
      toast.info("Salin teks prompt di bawah secara manual.");
    }
  };

  const quotaPct = quota
    ? Math.round((quota.quotaRemaining / Math.max(1, quota.quotaLimit)) * 100)
    : 100;
  const isQuotaExhausted = quota !== null && quota.quotaRemaining <= 0;
  const questionLen = (question ?? "").length;

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        {/* KARTU INLINE */}
        {variant === "full" && (
          <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-accent/85 via-card to-accent/40 p-5 shadow-sm">
            <div className="flex items-center gap-3.5">
              <div className="relative size-16 shrink-0 drop-shadow-md">
                <Image
                  src="/chem-mascot.png"
                  alt="Maskot Tutor Kimia CHEM"
                  fill
                  sizes="64px"
                  className="object-contain"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-sm font-bold text-foreground">
                    Tanya CHEM
                  </p>
                  <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[10px] font-bold text-primary">
                    AI Tutor + Sesi
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Bingung konsep atau rumus? Yuk diskusi bertahap bersama CHEM!
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex flex-col gap-2">
              <DialogTrigger
                render={
                  <Button
                    type="button"
                    size="lg"
                    className="h-auto min-h-10 w-full gap-2 rounded-xl px-3.5 py-2.5 text-center text-xs leading-snug font-semibold whitespace-normal shadow-sm shadow-primary/20 sm:text-[13px]"
                  />
                }
              >
                <Sparkles className="size-4 shrink-0" />
                <span>{TANYA_CHEM_BUTTON_TEXT}</span>
              </DialogTrigger>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openDirectlyToHistory}
                className="h-9 w-full gap-1.5 rounded-xl bg-card/85 text-xs font-semibold"
              >
                <History className="size-3.5 text-primary" />
                Riwayat Sesi Diskusi
              </Button>
            </div>
          </div>
        )}

        {/* MASKOT AVATAR MENGAMBANG DI POJOK KANAN BAWAH */}
        {!open && (
          <div className="fixed right-3 bottom-3 z-40 flex items-end gap-2 sm:right-5 sm:bottom-5">
            {!bubbleDismissed && (
              <div className="relative hidden max-w-[210px] rounded-2xl rounded-br-sm border border-primary/30 bg-card/95 px-3.5 py-2.5 text-xs shadow-xl shadow-primary/15 backdrop-blur sm:block">
                <button
                  type="button"
                  aria-label="Tutup sapaan CHEM"
                  onClick={() => setBubbleDismissed(true)}
                  className="absolute -top-2 -left-2 flex size-5 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-2xs hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={openDirectlyToChat}
                  className="text-left leading-snug font-semibold text-foreground hover:text-primary"
                >
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-primary">
                    Tutor AI Kimia
                  </span>
                  {TANYA_CHEM_BUTTON_TEXT}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={openDirectlyToChat}
              aria-label={TANYA_CHEM_BUTTON_TEXT}
              title={TANYA_CHEM_BUTTON_TEXT}
              className="group relative flex size-20 items-center justify-center transition-transform duration-200 hover:-translate-y-1.5 hover:scale-105 focus:outline-none sm:size-24"
            >
              <span className="pointer-events-none absolute inset-2 rounded-full bg-primary/20 blur-xl transition-opacity group-hover:bg-primary/35" />
              <Image
                src="/chem-mascot.png"
                alt="Buka Tutor AI Tanya CHEM"
                width={96}
                height={96}
                className="relative size-full object-contain drop-shadow-[0_8px_16px_rgba(13,148,136,0.32)]"
              />
              <span className="absolute -bottom-0.5 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-primary-foreground shadow-md ring-2 ring-background">
                CHEM
              </span>
            </button>
          </div>
        )}

        {/* DIALOG RUANG CHAT & HISTORI PER SESI */}
        <DialogContent className="flex h-[86vh] max-h-[90vh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-4xl">
          {/* Header Dialog */}
          <div className="border-b border-border/80 bg-gradient-to-r from-accent/65 via-card to-accent/30 px-5 pt-4 pb-3.5 sm:px-6">
            <DialogHeader>
              <div className="flex flex-wrap items-center justify-between gap-2 pr-7">
                <DialogTitle className="flex items-center gap-3 text-base font-bold sm:text-lg">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-2xl border border-primary/30 bg-accent shadow-xs">
                    <Image
                      src="/chem-avatar.png"
                      alt="CHEM"
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </span>
                  <div>
                    <span className="block leading-tight">
                      Tutor AI Kimia — CHEM
                    </span>
                    <span className="block text-[11px] font-normal text-muted-foreground">
                      Pendamping belajar Kesetimbangan Kimia Kelas XI
                    </span>
                  </div>
                </DialogTitle>

                <div className="flex items-center gap-2">
                  {quota && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
                        quota.quotaRemaining === 0
                          ? "bg-destructive/15 text-destructive"
                          : quota.quotaRemaining <= 5
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      Sisa kuota: {quota.quotaRemaining}/{quota.quotaLimit}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setDesktopMode((m) =>
                        m === "live" ? "external" : "live"
                      )
                    }
                    className="hidden rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary md:inline-flex"
                  >
                    {desktopMode === "live"
                      ? "Salin ke Gemini"
                      : "← Kembali ke Chat CHEM"}
                  </button>
                </div>
              </div>
              <DialogDescription className="truncate pt-0.5 text-xs">
                Konteks sesi:{" "}
                <strong className="text-foreground">
                  {activeSession?.pageSlug ?? pageContext}
                </strong>
              </DialogDescription>
            </DialogHeader>

            {quota && (
              <div className="mt-2.5 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all ${
                      quota.quotaRemaining === 0
                        ? "bg-destructive"
                        : quota.quotaRemaining <= 5
                          ? "bg-amber-500"
                          : "bg-primary"
                    }`}
                    style={{ width: `${quotaPct}%` }}
                  />
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  Terpakai{" "}
                  <strong className="text-foreground">{quota.quotaUsed}</strong>{" "}
                  dari {quota.quotaLimit} kuota pertanyaan
                </span>
              </div>
            )}

            {/* Tab Seluler */}
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1 text-xs md:hidden">
              <button
                type="button"
                onClick={() => setMobileView("chat")}
                className={`rounded-lg py-1.5 font-semibold transition-all ${
                  mobileView === "chat"
                    ? "bg-background text-primary shadow-2xs"
                    : "text-muted-foreground"
                }`}
              >
                Chat CHEM
              </button>
              <button
                type="button"
                onClick={() => setMobileView("history")}
                className={`rounded-lg py-1.5 font-semibold transition-all ${
                  mobileView === "history"
                    ? "bg-background text-primary shadow-2xs"
                    : "text-muted-foreground"
                }`}
              >
                Sesi ({safeSessions.length})
              </button>
              <button
                type="button"
                onClick={() => setMobileView("external")}
                className={`rounded-lg py-1.5 font-semibold transition-all ${
                  mobileView === "external"
                    ? "bg-background text-primary shadow-2xs"
                    : "text-muted-foreground"
                }`}
              >
                Salin Gemini
              </button>
            </div>
          </div>

          {/* Isi Utama Dialog */}
          <div className="grid min-h-0 flex-1 md:grid-cols-[270px_minmax(0,1fr)]">
            {/* PANEL KIRI: RIWAYAT PER SESI */}
            <aside
              className={`min-h-0 flex-col border-r border-border/80 bg-muted/20 ${
                mobileView === "history" ? "flex" : "hidden md:flex"
              }`}
            >
              <div className="space-y-2.5 border-b border-border/70 p-3">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleStartNewSession}
                  className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold shadow-2xs"
                >
                  <MessageSquarePlus className="size-3.5" />
                  Sesi Baru
                </Button>

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={historyQuery}
                    onChange={(e) => setHistoryQuery(e.target.value)}
                    placeholder="Cari sesi diskusi..."
                    className="h-8 w-full rounded-lg border border-border bg-card pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setHistoryScope("all")}
                    className={`rounded-md py-1 font-semibold transition-colors ${
                      historyScope === "all"
                        ? "bg-card text-primary shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Semua Sesi ({safeSessions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryScope("page")}
                    className={`rounded-md py-1 font-semibold transition-colors ${
                      historyScope === "page"
                        ? "bg-card text-primary shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Halaman Ini ({thisPageSessionCount})
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
                {loadingStatus ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    Memuat sesi...
                  </p>
                ) : filteredSessions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                    {safeSessions.length === 0
                      ? "Belum ada sesi diskusi. Mulai tanya CHEM dan seluruh percakapan dalam satu sesi akan tersimpan rapi di sini."
                      : "Tidak ada sesi yang cocok dengan filter."}
                  </div>
                ) : (
                  filteredSessions.map((sess) => {
                    const isSelected = activeSessionId === sess.sessionId;
                    const msgCount = Array.isArray(sess.messages)
                      ? sess.messages.length
                      : 0;
                    return (
                      <button
                        key={sess.sessionId}
                        type="button"
                        onClick={() => handleSelectSession(sess)}
                        className={`flex w-full flex-col gap-1.5 rounded-xl border p-2.5 text-left transition-all ${
                          isSelected
                            ? "border-primary bg-accent/75 shadow-2xs"
                            : "border-transparent bg-card/75 hover:border-border hover:bg-card"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-1 flex-1 text-xs font-semibold leading-snug text-foreground">
                            {sess.title}
                          </p>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold text-primary">
                            <MessagesSquare className="size-2.5" />
                            {msgCount}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1.5 text-[10px] text-muted-foreground">
                          <span className="truncate rounded bg-muted px-1.5 py-0.5 font-medium text-foreground/80">
                            {sess.pageSlug}
                          </span>
                          <span className="shrink-0">
                            {formatHistoryDate(sess.updatedAt)}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* PANEL KANAN: RUANG CHAT SESI AKTIF ATAU MODE EKSTERNAL */}
            {desktopMode === "external" || mobileView === "external" ? (
              <div
                className={`flex-col space-y-4 overflow-y-auto p-5 sm:p-6 ${
                  mobileView === "external" || desktopMode === "external"
                    ? "flex"
                    : "hidden"
                }`}
              >
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Mode cadangan bila kuota habis: sistem menyiapkan prompt tutor
                  CHEM lengkap beserta konteks halaman untuk ditempel di
                  aplikasi Gemini.
                </p>

                <Textarea
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Contoh: Mengapa zat padat (s) tidak dimasukkan ke dalam persamaan Kc?"
                  className="rounded-xl text-sm"
                />

                <Button
                  type="button"
                  size="lg"
                  onClick={handlePrepareExternal}
                  className="h-11 w-full rounded-xl text-sm font-semibold"
                >
                  Salin Prompt &amp; Siapkan Tautan Gemini
                </Button>

                {externalResult && externalResult.externalUrl && (
                  <div className="space-y-3 rounded-2xl border border-border bg-muted/30 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground">
                        Prompt siap ditempel
                      </p>
                      <button
                        type="button"
                        onClick={handlePrepareExternal}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        {copiedPrompt ? (
                          <>
                            <Check className="size-3.5" /> Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" /> Salin ulang
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="max-h-36 overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-card p-3 font-mono text-xs text-foreground/90">
                      {externalResult.preparedPrompt}
                    </pre>
                    <Button
                      render={
                        <a
                          href={externalResult.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                      size="lg"
                      className="h-11 w-full gap-1.5 rounded-xl text-sm font-semibold"
                    >
                      <span>Buka Aplikasi Gemini</span>
                      <ExternalLink className="size-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`min-h-0 flex-col ${
                  mobileView === "chat" ? "flex" : "hidden md:flex"
                }`}
              >
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
                  {loadingStatus ? (
                    <div className="flex items-center justify-center gap-2 py-12 text-xs text-muted-foreground">
                      <Loader2 className="size-4 animate-spin text-primary" />
                      Memuat sesi Tanya CHEM...
                    </div>
                  ) : activeMessages.length === 0 ? (
                    <div className="space-y-4 rounded-2xl border border-primary/20 bg-gradient-to-br from-accent/45 via-card to-muted/20 p-5">
                      <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
                        <Image
                          src="/chem-mascot.png"
                          alt="Tutor CHEM"
                          width={84}
                          height={84}
                          className="size-20 shrink-0 object-contain drop-shadow-md"
                        />
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-foreground">
                            Sesi Diskusi Baru bersama CHEM 👋
                          </p>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            Semua tanya-jawabmu di sesi ini akan tergabung dalam{" "}
                            <strong className="text-foreground">
                              satu sesi percakapan
                            </strong>
                            . Pilih contoh pertanyaan di bawah atau buka sesi
                            sebelumnya di panel samping.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {starterPrompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => setQuestion(prompt)}
                            className="rounded-xl border border-primary/25 bg-card px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-accent/60"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    activeMessages.map((entry) => (
                      <div key={entry.id} className="space-y-2.5">
                        {/* Pertanyaan Siswa */}
                        <div className="flex flex-col items-end gap-1">
                          <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground shadow-xs">
                            {entry.question}
                          </div>
                          <span className="px-1 text-[10px] text-muted-foreground">
                            {formatHistoryDate(entry.createdAt)}
                          </span>
                        </div>

                        {/* Jawaban CHEM */}
                        <div className="flex items-start gap-2.5">
                          <span className="relative mt-0.5 size-8 shrink-0 overflow-hidden rounded-xl border border-primary/25 bg-accent shadow-2xs">
                            <Image
                              src="/chem-avatar.png"
                              alt="CHEM"
                              fill
                              sizes="32px"
                              className="object-cover"
                            />
                          </span>
                          <div className="min-w-0 flex-1 space-y-2.5 rounded-2xl rounded-tl-sm border border-border bg-card p-4 shadow-2xs">
                            <ChemMessageRenderer content={entry.answer} />
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
                              <button
                                type="button"
                                onClick={() => handleCopyAnswer(entry)}
                                className="inline-flex items-center gap-1 font-medium hover:text-primary"
                              >
                                {copiedAnswerId === entry.id ? (
                                  <>
                                    <Check className="size-3 text-emerald-600" />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="size-3" />
                                    <span>Salin penjelasan</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={entry.reported}
                                onClick={() => handleReport(entry.id)}
                                className={`inline-flex items-center gap-1 transition-colors ${
                                  entry.reported
                                    ? "font-medium text-amber-700"
                                    : "hover:text-destructive"
                                }`}
                              >
                                <Flag className="size-3" />
                                {entry.reported
                                  ? "Dilaporkan"
                                  : "Tandai kurang tepat"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}

                  {isPending && (
                    <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <span className="relative size-8 shrink-0 overflow-hidden rounded-xl border border-primary/25 bg-accent">
                        <Image
                          src="/chem-avatar.png"
                          alt="CHEM"
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </span>
                      <Loader2 className="size-3.5 animate-spin text-primary" />
                      <span>
                        CHEM sedang menyusun langkah penjelasan &amp; rumus...
                      </span>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                <form
                  onSubmit={handleSendLive}
                  className="space-y-2 border-t border-border/80 bg-card/95 px-5 py-3.5 sm:px-6"
                >
                  {isQuotaExhausted || !aiConfigured ? (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs text-amber-950">
                      <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
                      <p>
                        {!aiConfigured
                          ? "Kunci AI server belum terdeteksi. Gunakan mode Salin ke Gemini."
                          : `Kuota pertanyaan kamu (${quota?.quotaLimit} pertanyaan) sudah habis. Kamu tetap bisa membuka seluruh Sesi Diskusi sebelumnya di panel samping atau memakai mode Salin ke Gemini.`}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-end gap-2">
                        <Textarea
                          id="chem-live-question"
                          rows={2}
                          maxLength={600}
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handleSendLive();
                            }
                          }}
                          placeholder="Lanjutkan diskusi di sesi ini (Enter kirim, Shift+Enter baris baru)..."
                          disabled={isPending}
                          className="min-h-[52px] flex-1 resize-none rounded-2xl text-sm"
                        />
                        <Button
                          type="submit"
                          size="lg"
                          disabled={
                            isPending || (question ?? "").trim().length < 3
                          }
                          className="h-[52px] shrink-0 gap-1.5 rounded-2xl px-4 text-xs font-semibold shadow-sm sm:px-5 sm:text-sm"
                        >
                          {isPending ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <>
                              <Send className="size-4" />
                              <span>Tanya</span>
                            </>
                          )}
                        </Button>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>
                          Pertanyaan lanjutan otomatis tergabung dalam sesi ini.
                        </span>
                        <span className="font-mono">{questionLen}/600</span>
                      </div>
                    </>
                  )}
                </form>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
