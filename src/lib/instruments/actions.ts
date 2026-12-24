"use server";

import { revalidatePath } from "next/cache";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type TestType = "tryout" | "pretest" | "posttest";

export interface SafeTestQuestion {
  id: string;
  number: number;
  stem: string;
  options: { label: string; text: string }[];
}

export interface TestSessionPayload {
  status: "not_configured" | "closed" | "empty" | "submitted" | "active";
  testSetId?: string;
  attemptId?: string;
  durationMin?: number | null;
  startedAt?: string;
  submittedAt?: string | null;
  questions?: SafeTestQuestion[];
  savedChoices?: Record<string, string>;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function loadTestSession(
  testType: TestType
): Promise<TestSessionPayload> {
  if (!isSupabaseConfigured()) {
    return { status: "not_configured" };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "closed" };

  const admin = createAdminSupabaseClient();
  const { data: testSet } = await admin
    .from("test_sets")
    .select("id, type, question_ids, is_open, duration_min")
    .eq("type", testType)
    .maybeSingle<{
      id: string;
      type: TestType;
      question_ids: string[];
      is_open: boolean;
      duration_min: number | null;
    }>();

  if (!testSet || !testSet.is_open) {
    return { status: "closed" };
  }

  if (!testSet.question_ids || testSet.question_ids.length === 0) {
    return { status: "empty" };
  }

  // Ambil atau buat attempt (unik per user_id & test_set_id)
  let { data: attempt } = await supabase
    .from("attempts")
    .select("id, started_at, submitted_at")
    .eq("user_id", user.id)
    .eq("test_set_id", testSet.id)
    .maybeSingle<{
      id: string;
      started_at: string;
      submitted_at: string | null;
    }>();

  if (!attempt) {
    const { data: created } = await supabase
      .from("attempts")
      .insert({
        user_id: user.id,
        test_set_id: testSet.id,
      })
      .select("id, started_at, submitted_at")
      .single<{
        id: string;
        started_at: string;
        submitted_at: string | null;
      }>();
    attempt = created;
  }

  if (!attempt) {
    return { status: "closed" };
  }

  if (attempt.submitted_at) {
    return {
      status: "submitted",
      testSetId: testSet.id,
      attemptId: attempt.id,
      submittedAt: attempt.submitted_at,
    };
  }

  // Ambil soal aman (TANPA key & explanation) & jawaban tersimpan secara paralel
  const [{ data: rawQuestions }, { data: savedRows }] = await Promise.all([
    admin
      .from("questions")
      .select("id, number, stem, options")
      .in("id", testSet.question_ids),
    supabase
      .from("answers")
      .select("question_id, choice")
      .eq("attempt_id", attempt.id),
  ]);

  const safeQuestions = deterministicShuffle(
    (rawQuestions ?? []) as SafeTestQuestion[],
    `${user.id}:${testSet.id}`
  );

  const savedChoices: Record<string, string> = {};
  for (const row of savedRows ?? []) {
    if (row.choice) {
      savedChoices[row.question_id] = row.choice;
    }
  }

  return {
    status: "active",
    testSetId: testSet.id,
    attemptId: attempt.id,
    durationMin: testSet.duration_min,
    startedAt: attempt.started_at,
    submittedAt: null,
    questions: safeQuestions,
    savedChoices,
  };
}

export async function autosaveTestAnswerAction(
  attemptId: string,
  questionId: string,
  choice: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sesi tidak ditemukan." };

  const admin = createAdminSupabaseClient();
  const { data: attempt } = await admin
    .from("attempts")
    .select("id, user_id, started_at, submitted_at, test_sets(duration_min)")
    .eq("id", attemptId)
    .maybeSingle<{
      id: string;
      user_id: string;
      started_at: string;
      submitted_at: string | null;
      test_sets: { duration_min: number | null } | { duration_min: number | null }[] | null;
    }>();

  if (!attempt || attempt.user_id !== user.id) {
    return { ok: false, error: "Sesi tes tidak valid." };
  }

  if (attempt.submitted_at) {
    return { ok: false, error: "Jawaban tidak dapat diubah karena tes sudah dikirim." };
  }

  const ts = Array.isArray(attempt.test_sets)
    ? attempt.test_sets[0]
    : attempt.test_sets;
  if (ts?.duration_min && ts.duration_min > 0) {
    const deadlineMs =
      new Date(attempt.started_at).getTime() + ts.duration_min * 60_000 + 15_000;
    if (Date.now() > deadlineMs) {
      return {
        ok: false,
        error: "Waktu pengerjaan tes telah habis. Silakan kirim jawaban Anda.",
      };
    }
  }

  const { error } = await supabase.from("answers").upsert(
    {
      attempt_id: attemptId,
      question_id: questionId,
      choice: choice.trim().toUpperCase(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "attempt_id,question_id" }
  );

  if (error) {
    return {
      ok: false,
      error: "Jawaban tidak dapat diubah (tes mungkin sudah dikirim).",
    };
  }
  return { ok: true };
}

/**
 * Pengiriman & penilaian tes penelitian 100% di server.
 * Menolak kirim ganda dan TIDAK pernah mengembalikan kunci atau is_correct ke klien.
 */
export async function submitTestAttemptAction(
  attemptId: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sesi tidak ditemukan." };

  const admin = createAdminSupabaseClient();
  const { data: attempt } = await admin
    .from("attempts")
    .select("id, user_id, test_set_id, submitted_at")
    .eq("id", attemptId)
    .maybeSingle<{
      id: string;
      user_id: string;
      test_set_id: string;
      submitted_at: string | null;
    }>();

  if (!attempt || attempt.user_id !== user.id) {
    return { ok: false, error: "Percobaan tes tidak valid." };
  }

  if (attempt.submitted_at) {
    return {
      ok: false,
      error: "Kirim ganda ditolak: jawaban tes Anda sudah pernah dikirim.",
    };
  }

  const { data: testSet } = await admin
    .from("test_sets")
    .select("id, type, question_ids")
    .eq("id", attempt.test_set_id)
    .single<{ id: string; type: TestType; question_ids: string[] }>();

  if (!testSet) {
    return { ok: false, error: "Set tes tidak ditemukan." };
  }

  const questionIds = testSet?.question_ids ?? [];
  const [{ data: keys }, { data: studentAnswers }] = await Promise.all([
    admin.from("questions").select("id, key").in("id", questionIds),
    admin
      .from("answers")
      .select("question_id, choice")
      .eq("attempt_id", attempt.id),
  ]);

  const keyMap = new Map<string, string>();
  for (const row of keys ?? []) {
    keyMap.set(row.id, row.key.trim().toUpperCase());
  }

  let correctCount = 0;
  const gradedUpdates: {
    attempt_id: string;
    question_id: string;
    choice: string | null;
    is_correct: boolean;
    updated_at: string;
  }[] = [];

  const now = new Date().toISOString();
  const answerMap = new Map<string, string | null>();
  for (const row of studentAnswers ?? []) {
    answerMap.set(row.question_id, row.choice);
  }

  for (const qId of questionIds) {
    const chosen = answerMap.get(qId)?.trim().toUpperCase() ?? null;
    const expected = keyMap.get(qId);
    const isCorrect = Boolean(chosen && expected && chosen === expected);
    if (isCorrect) correctCount += 1;
    gradedUpdates.push({
      attempt_id: attempt.id,
      question_id: qId,
      choice: chosen,
      is_correct: isCorrect,
      updated_at: now,
    });
  }

  if (gradedUpdates.length > 0) {
    await admin
      .from("answers")
      .upsert(gradedUpdates, { onConflict: "attempt_id,question_id" });
  }

  const total = questionIds.length || 20;
  const score = Number(((correctCount / total) * 100).toFixed(2));

  const { error: updateErr } = await admin
    .from("attempts")
    .update({ submitted_at: now, score })
    .eq("id", attempt.id)
    .is("submitted_at", null);

  if (updateErr) {
    return { ok: false, error: "Gagal mengunci pengiriman tes." };
  }

  revalidatePath(`/tes/${testSet.type}`);
  return { ok: true };
}

export async function saveSurveyAction(payload: {
  scores: Record<number, number>;
  helpful: string;
  difficulty: string;
  suggestion: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sesi tidak ditemukan." };

  const now = new Date().toISOString();
  const rows = Object.entries(payload.scores).map(([itemNo, score]) => ({
    user_id: user.id,
    item_no: Number(itemNo),
    score: Number(score),
    updated_at: now,
  }));

  if (rows.length < 18) {
    return {
      ok: false,
      error: "Mohon lengkapi seluruh 18 pernyataan angket terlebih dahulu.",
    };
  }

  const [{ error: respError }, { error: commentError }] = await Promise.all([
    supabase
      .from("survey_responses")
      .upsert(rows, { onConflict: "user_id,item_no" }),
    supabase.from("survey_comments").upsert(
      {
        user_id: user.id,
        helpful: payload.helpful.trim(),
        difficulty: payload.difficulty.trim(),
        suggestion: payload.suggestion.trim(),
        updated_at: now,
      },
      { onConflict: "user_id" }
    ),
  ]);

  if (respError) return { ok: false, error: respError.message };
  if (commentError) return { ok: false, error: commentError.message };

  revalidatePath("/angket");
  return { ok: true };
}

export async function saveValidationAction(payload: {
  type: "materi" | "media";
  scores: Record<number, number>;
  validatorName: string;
  validatorNip: string;
  validatedAt: string;
  comment: string;
  verdict: "tanpa_revisi" | "revisi" | "belum_layak";
}): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sesi tidak ditemukan." };

  const expectedCount = payload.type === "materi" ? 27 : 26;
  const rows = Object.entries(payload.scores).map(([itemNo, score]) => ({
    validator_id: user.id,
    type: payload.type,
    item_no: Number(itemNo),
    score: Number(score),
    updated_at: new Date().toISOString(),
  }));

  if (rows.length < expectedCount) {
    return {
      ok: false,
      error: `Mohon isi skor untuk seluruh ${expectedCount} butir validasi.`,
    };
  }

  const [{ error: valError }, { error: sumError }] = await Promise.all([
    supabase
      .from("validations")
      .upsert(rows, { onConflict: "validator_id,type,item_no" }),
    supabase.from("validation_summaries").upsert(
      {
        validator_id: user.id,
        validator_name: payload.validatorName.trim(),
        validator_nip: payload.validatorNip.trim(),
        validated_at: payload.validatedAt || null,
        comment: payload.comment.trim(),
        verdict: payload.verdict,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "validator_id" }
    ),
  ]);

  if (valError) return { ok: false, error: valError.message };
  if (sumError) return { ok: false, error: sumError.message };

  revalidatePath("/validasi");
  return { ok: true };
}
