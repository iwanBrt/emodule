"use server";

import { requireSessionUser } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  generateChemReply,
  isAiGatewayConfigured,
  type ChatTurn,
} from "./ai-client";
import {
  evaluateStudentQuota,
  getQuotaConfigForRole,
  type QuotaStatus,
} from "./rate-limit";
import {
  createChemSessionId,
  encodePageSlugWithSession,
  groupLogsIntoSessions,
  parseSessionFromPageSlug,
  type ChemChatSession,
  type SessionLogItem,
} from "./sessions";

export type ChemLogEntry = SessionLogItem;

export interface ChemSessionStatus {
  aiConfigured: boolean;
  quota: QuotaStatus;
  sessions: ChemChatSession[];
  /** Kompatibilitas HMR */
  historyLogs: ChemLogEntry[];
  recentLogs: ChemLogEntry[];
}

const MAX_QUESTION_LENGTH = 600;
const MIN_QUESTION_LENGTH = 3;

// Pengunci permintaan paralel per user untuk mencegah race condition (TOCTOU) pada kuota AI.
const activeAskUsers = new Set<string>();

async function hasActiveUnsubmittedExam(userId: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("attempts")
    .select("id, submitted_at, test_sets!inner(is_open)")
    .eq("user_id", userId)
    .is("submitted_at", null)
    .limit(5);

  if (!data || data.length === 0) return false;
  return data.some((row) => {
    const ts = Array.isArray(row.test_sets) ? row.test_sets[0] : row.test_sets;
    return Boolean(ts?.is_open);
  });
}

async function fetchUserQuestionCount(userId: string): Promise<number> {
  if (!isSupabaseConfigured()) return 0;
  const supabase = await createServerSupabaseClient();
  const { count } = await supabase
    .from("ai_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  return count ?? 0;
}

export async function getChemStatusAction(): Promise<ChemSessionStatus> {
  const user = await requireSessionUser();
  const config = getQuotaConfigForRole(user.role);
  const aiConfigured = isAiGatewayConfigured();

  if (!isSupabaseConfigured()) {
    return {
      aiConfigured,
      quota: evaluateStudentQuota(0, config),
      sessions: [],
      historyLogs: [],
      recentLogs: [],
    };
  }

  const supabase = await createServerSupabaseClient();
  const [usedCount, { data: logs }] = await Promise.all([
    fetchUserQuestionCount(user.id),
    supabase
      .from("ai_logs")
      .select("id, page_slug, question, answer, reported, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(120),
  ]);

  const sessions = groupLogsIntoSessions(logs ?? []);
  const flatLogs = sessions.flatMap((s) => s.messages);

  return {
    aiConfigured,
    quota: evaluateStudentQuota(usedCount, config),
    sessions,
    historyLogs: flatLogs,
    recentLogs: flatLogs,
  };
}

export async function askChemAction(payload: {
  sessionId?: string;
  pageContext: string;
  question: string;
  recentTurns?: ChatTurn[];
}): Promise<{
  ok: boolean;
  error?: string;
  entry?: ChemLogEntry;
  quota?: QuotaStatus;
}> {
  const user = await requireSessionUser();
  const config = getQuotaConfigForRole(user.role);

  const trimmedQuestion = (payload.question ?? "").trim();
  const cleanContext =
    parseSessionFromPageSlug(payload.pageContext ?? "Umum").pageContext.slice(
      0,
      115
    ) || "Umum";
  const resolvedSessionId =
    (payload.sessionId ?? "").trim() || createChemSessionId();

  if (trimmedQuestion.length < MIN_QUESTION_LENGTH) {
    return {
      ok: false,
      error: `Pertanyaan minimal ${MIN_QUESTION_LENGTH} karakter.`,
    };
  }

  if (trimmedQuestion.length > MAX_QUESTION_LENGTH) {
    return {
      ok: false,
      error: `Pertanyaan terlalu panjang (maksimal ${MAX_QUESTION_LENGTH} karakter).`,
    };
  }

  if (user.role === "siswa" && (await hasActiveUnsubmittedExam(user.id))) {
    return {
      ok: false,
      error:
        "Fitur Tanya CHEM dinonaktifkan selama sesi tes penelitian (Tryout/Pretest/Posttest) belum dikirim.",
    };
  }

  if (activeAskUsers.has(user.id)) {
    return {
      ok: false,
      error:
        "Pertanyaan sebelumnya masih diproses. Tunggu sebentar sebelum mengirim pertanyaan berikutnya.",
    };
  }

  activeAskUsers.add(user.id);
  try {
    const usedCount = await fetchUserQuestionCount(user.id);
    const preCheck = evaluateStudentQuota(usedCount, config);
    if (!preCheck.allowed) {
      return {
        ok: false,
        error: preCheck.reason ?? "Kuota pertanyaan siswa sudah habis.",
        quota: preCheck,
      };
    }

    const aiResult = await generateChemReply({
      pageContext: cleanContext,
      question: trimmedQuestion,
      recentTurns: payload.recentTurns,
    });

    if (!aiResult.ok) {
      return {
        ok: false,
        error: aiResult.error,
        quota: preCheck,
      };
    }

    const latestUsedCount = await fetchUserQuestionCount(user.id);
    const postCheck = evaluateStudentQuota(latestUsedCount, config);
    if (!postCheck.allowed) {
      return {
        ok: false,
        error: postCheck.reason ?? "Kuota pertanyaan siswa sudah habis.",
        quota: postCheck,
      };
    }

    const nowIso = new Date().toISOString();
    let insertedId = `local-${Date.now()}`;
    const encodedPageSlug = encodePageSlugWithSession(
      resolvedSessionId,
      cleanContext
    );

    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      const { data: inserted, error: insertError } = await supabase
        .from("ai_logs")
        .insert({
          user_id: user.id,
          page_slug: encodedPageSlug,
          question: trimmedQuestion,
          answer: aiResult.answer,
        })
        .select("id, created_at")
        .single();

      if (!insertError && inserted) {
        insertedId = inserted.id;
      }
    }

    const updatedQuota = evaluateStudentQuota(latestUsedCount + 1, config);

    return {
      ok: true,
      entry: {
        id: insertedId,
        sessionId: resolvedSessionId,
        pageSlug: cleanContext,
        question: trimmedQuestion,
        answer: aiResult.answer,
        reported: false,
        createdAt: nowIso,
      },
      quota: updatedQuota,
    };
  } finally {
    activeAskUsers.delete(user.id);
  }
}

export async function reportChemAnswerAction(
  logId: string
): Promise<{ ok: boolean; error?: string }> {
  const user = await requireSessionUser();
  if (!isSupabaseConfigured() || logId.startsWith("local-")) {
    return { ok: true };
  }

  const admin = createAdminSupabaseClient();
  const { data: existing } = await admin
    .from("ai_logs")
    .select("id, user_id")
    .eq("id", logId)
    .maybeSingle();

  if (!existing || existing.user_id !== user.id) {
    return { ok: false, error: "Log percakapan tidak ditemukan." };
  }

  const { error } = await admin
    .from("ai_logs")
    .update({ reported: true })
    .eq("id", logId);

  if (error) {
    return { ok: false, error: "Gagal mengirim laporan jawaban." };
  }

  return { ok: true };
}
