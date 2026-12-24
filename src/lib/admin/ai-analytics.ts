"use server";

import { getAdminAnalyticsData } from "@/lib/admin/actions";
import {
  ADMIN_AI_PRESETS,
  buildAdminResearchSnapshotText,
  CHEM_ANALYTICS_SYSTEM_PROMPT,
  type AdminAiPresetId,
  type QualitativeResearchSnapshot,
} from "@/lib/admin/ai-analytics-utils";
import { requireSessionUser } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  callAiGatewayChat,
  isAiGatewayConfigured,
  type ChatTurn,
} from "@/lib/tutor/ai-client";

async function fetchQualitativeResearchSnapshot(): Promise<QualitativeResearchSnapshot> {
  if (!isSupabaseConfigured()) {
    return {
      reflections: [],
      validatorComments: [],
      surveyComments: [],
    };
  }

  const admin = createAdminSupabaseClient();
  const [
    { data: reflectionRows },
    { data: validatorRows },
    { data: surveyRows },
  ] = await Promise.all([
    admin
      .from("reflections")
      .select("data, updated_at, users(code)")
      .order("updated_at", { ascending: false })
      .limit(40),
    admin
      .from("validation_summaries")
      .select("verdict, comment, users(expert_type)")
      .order("validated_at", { ascending: false })
      .limit(15),
    admin
      .from("survey_comments")
      .select("helpful, difficulty, suggestion")
      .limit(40),
  ]);

  const reflections = (reflectionRows ?? []).map((row) => {
    const u = Array.isArray(row.users) ? row.users[0] : row.users;
    const rawData =
      row.data && typeof row.data === "object"
        ? (row.data as Record<string, unknown>)
        : {};
    return {
      userCode: u?.code ?? "ANON",
      understood: String(rawData.q1 ?? "").trim().slice(0, 180),
      difficult: String(rawData.q3 ?? "").trim().slice(0, 200),
      aiFeedback: String(rawData.q4 ?? "").trim().slice(0, 180),
    };
  });

  const validatorComments = (validatorRows ?? []).map((row) => {
    const u = Array.isArray(row.users) ? row.users[0] : row.users;
    const roleLabel =
      u?.expert_type === "media"
        ? "Ahli Media"
        : u?.expert_type === "materi"
          ? "Ahli Materi"
          : "Validator";
    return {
      expertRole: roleLabel,
      verdict: String(row.verdict ?? "-"),
      comment: String(row.comment ?? "").trim().slice(0, 400),
    };
  });

  const surveyComments = (surveyRows ?? []).map((row) => ({
    helpful: String(row.helpful ?? "").trim().slice(0, 180),
    difficulty: String(row.difficulty ?? "").trim().slice(0, 180),
    suggestion: String(row.suggestion ?? "").trim().slice(0, 200),
  }));

  return {
    reflections,
    validatorComments,
    surveyComments,
  };
}

export async function askAdminAnalyticsAiAction(payload: {
  presetId?: AdminAiPresetId;
  customQuestion?: string;
  recentTurns?: ChatTurn[];
}): Promise<{
  ok: boolean;
  answer?: string;
  promptUsed?: string;
  error?: string;
}> {
  await requireSessionUser(["admin"]);

  if (!isAiGatewayConfigured()) {
    return {
      ok: false,
      error:
        "Konfigurasi AI gateway (BASE_URL & API_KEY) belum diatur pada environment server.",
    };
  }

  const preset = payload.presetId
    ? ADMIN_AI_PRESETS.find((p) => p.id === payload.presetId)
    : undefined;
  const userQuestion = (payload.customQuestion ?? preset?.prompt ?? "").trim();

  if (userQuestion.length < 4) {
    return {
      ok: false,
      error: "Pilih salah satu mode analisis atau ketik pertanyaan minimal 4 karakter.",
    };
  }
  if (userQuestion.length > 900) {
    return {
      ok: false,
      error: "Pertanyaan analisis maksimal 900 karakter.",
    };
  }

  const [analyticsData, qualitative] = await Promise.all([
    getAdminAnalyticsData(),
    fetchQualitativeResearchSnapshot(),
  ]);

  const snapshotText = buildAdminResearchSnapshotText(
    analyticsData,
    qualitative
  );

  const systemInstruction = [
    CHEM_ANALYTICS_SYSTEM_PROMPT,
    "",
    "Berikut adalah snapshot data penelitian live dari database saat ini:",
    snapshotText,
  ].join("\n");

  // Catatan penting: JANGAN menyimpan diskusi analitik Admin ke tabel `ai_logs`
  // agar log penelitian interaksi belajar siswa tetap murni 100%.
  const result = await callAiGatewayChat({
    systemInstruction,
    userPrompt: userQuestion,
    recentTurns: payload.recentTurns,
    temperature: 0.25,
    maxTokens: 1600,
    timeoutMs: 28000,
    fallbackErrorMessage:
      "Layanan CHEM Analytics sedang sibuk. Silakan coba kembali beberapa saat lagi.",
  });

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  return {
    ok: true,
    answer: result.answer,
    promptUsed: preset ? preset.label : userQuestion,
  };
}
