"use server";

import { requireSessionUser } from "@/lib/auth/session";
import {
  buildModuleManifestForValidator,
  buildRevisionDraftPrompt,
  CHEM_INSPECTOR_SYSTEM_PROMPT,
} from "@/lib/instruments/ai-validator-utils";
import {
  callAiGatewayChat,
  generateChemReply,
  isAiGatewayConfigured,
  type ChatTurn,
} from "@/lib/tutor/ai-client";

/**
 * Menguji respons mesin Tutor Siswa (`generateChemReply`) secara langsung dari
 * ruang kerja Validator TANPA mencatat ke tabel `public.ai_logs`, sehingga data
 * penelitian siswa tetap bersih.
 */
export async function testStudentTutorForValidatorAction(payload: {
  pageContext: string;
  question: string;
}): Promise<{
  ok: boolean;
  answer?: string;
  modelUsed?: string;
  error?: string;
}> {
  await requireSessionUser(["validator", "admin"]);

  if (!isAiGatewayConfigured()) {
    return {
      ok: false,
      error: "Konfigurasi AI gateway belum diatur di server.",
    };
  }

  const question = payload.question.trim();
  if (question.length < 4) {
    return { ok: false, error: "Pertanyaan uji minimal 4 karakter." };
  }
  if (question.length > 600) {
    return { ok: false, error: "Pertanyaan uji maksimal 600 karakter." };
  }

  const pageContext =
    payload.pageContext.trim() || "Materi Kesetimbangan Kimia (Simulasi Validator)";

  const res = await generateChemReply({
    pageContext,
    question,
  });

  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  return {
    ok: true,
    answer: res.answer,
    modelUsed: res.modelUsed,
  };
}

/**
 * Menyusun draf catatan & saran revisi berdasarkan butir-butir yang diberi
 * skor rendah oleh validator pada lembar validasi (tanpa mengubah skor).
 */
export async function draftValidatorRevisionNotesAction(payload: {
  type: "materi" | "media";
  verdict: "tanpa_revisi" | "revisi" | "belum_layak";
  scores: Record<number, number>;
  existingComment?: string;
}): Promise<{
  ok: boolean;
  draft?: string;
  error?: string;
}> {
  await requireSessionUser(["validator", "admin"]);

  if (!isAiGatewayConfigured()) {
    return {
      ok: false,
      error: "Konfigurasi AI gateway belum diatur di server.",
    };
  }

  const userPrompt = buildRevisionDraftPrompt(payload);
  const systemInstruction = [
    CHEM_INSPECTOR_SYSTEM_PROMPT,
    "",
    buildModuleManifestForValidator(),
  ].join("\n");

  const res = await callAiGatewayChat({
    systemInstruction,
    userPrompt,
    temperature: 0.3,
    maxTokens: 1100,
    timeoutMs: 25000,
    fallbackErrorMessage:
      "Layanan CHEM Inspector sedang sibuk. Silakan coba kembali sesaat lagi.",
  });

  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  return {
    ok: true,
    draft: res.answer,
  };
}

/**
 * Menjawab pertanyaan validator terkait cakupan CP/TP, indikator 11.4.1-11.4.5,
 * struktur halaman, dan fitur teknis e-modul.
 */
export async function askValidatorInspectorAction(payload: {
  type: "materi" | "media";
  question: string;
  recentTurns?: ChatTurn[];
}): Promise<{
  ok: boolean;
  answer?: string;
  error?: string;
}> {
  await requireSessionUser(["validator", "admin"]);

  if (!isAiGatewayConfigured()) {
    return {
      ok: false,
      error: "Konfigurasi AI gateway belum diatur di server.",
    };
  }

  const question = payload.question.trim();
  if (question.length < 4) {
    return { ok: false, error: "Pertanyaan minimal 4 karakter." };
  }
  if (question.length > 700) {
    return { ok: false, error: "Pertanyaan maksimal 700 karakter." };
  }

  const roleContext =
    payload.type === "materi"
      ? "Validator saat ini sedang mengaudit Instrumen Ahli Materi (27 butir: Kesesuaian CP/TP, Penyajian, Pembelajaran, dan Tanya AI)."
      : "Validator saat ini sedang mengaudit Instrumen Ahli Media (26 butir: Tampilan, Desain, Navigasi, Keterbacaan, Penggunaan, dan Tanya AI).";

  const systemInstruction = [
    CHEM_INSPECTOR_SYSTEM_PROMPT,
    roleContext,
    "",
    buildModuleManifestForValidator(),
  ].join("\n");

  const res = await callAiGatewayChat({
    systemInstruction,
    userPrompt: question,
    recentTurns: payload.recentTurns,
    temperature: 0.25,
    maxTokens: 1200,
    timeoutMs: 25000,
    fallbackErrorMessage:
      "Layanan CHEM Inspector sedang sibuk. Silakan coba kembali sesaat lagi.",
  });

  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  return {
    ok: true,
    answer: res.answer,
  };
}
