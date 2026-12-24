"use server";

import { revalidatePath } from "next/cache";
import {
  buildSiswaEmail,
  buildValidatorEmail,
  MIN_PIN_LENGTH,
  type ExpertType,
} from "@/lib/auth/constants";
import { requireSessionUser } from "@/lib/auth/session";
import {
  calculateDifficulty,
  calculateDiscrimination,
  calculateDistractorEffectiveness,
  calculateFeasibilityOrResponse,
  calculateKR20,
  calculateNGain,
  calculateOneSampleTTest,
  calculatePointBiserialValidity,
  calculateShapiroWilk,
} from "@/lib/stats";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { TestType } from "@/lib/instruments/actions";
import { parseSessionFromPageSlug } from "@/lib/tutor/sessions";

export async function createClassAction(payload: {
  name: string;
  code: string;
  schoolYear: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const code = payload.code.trim().toUpperCase();
  const name = payload.name.trim();
  const schoolYear = payload.schoolYear.trim();

  if (code.length < 2 || name.length < 2) {
    return { ok: false, error: "Nama dan kode kelas wajib diisi." };
  }

  const admin = createAdminSupabaseClient();
  const { error } = await admin.from("classes").insert({
    code,
    name,
    school_year: schoolYear || "2026/2027",
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/kelas");
  return { ok: true };
}

export async function createStudentAccountAction(payload: {
  classId: string;
  classCode: string;
  studentCode: string;
  pin: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const studentCode = payload.studentCode.trim().toUpperCase();
  const pin = payload.pin.trim();

  if (studentCode.length < 2) {
    return { ok: false, error: "Kode siswa minimal 2 karakter." };
  }
  if (pin.length < MIN_PIN_LENGTH) {
    return {
      ok: false,
      error: `PIN siswa minimal ${MIN_PIN_LENGTH} karakter.`,
    };
  }

  const email = buildSiswaEmail(payload.classCode, studentCode);
  const admin = createAdminSupabaseClient();

  const { data: created, error: authErr } = await admin.auth.admin.createUser({
    email,
    password: pin,
    email_confirm: true,
    app_metadata: { role: "siswa", code: studentCode },
  });

  if (authErr || !created.user) {
    return {
      ok: false,
      error: authErr?.message ?? "Gagal membuat akun auth siswa.",
    };
  }

  const { error: profileErr } = await admin.from("users").insert({
    id: created.user.id,
    role: "siswa",
    code: studentCode,
    class_id: payload.classId,
    expert_type: null,
  });

  if (profileErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { ok: false, error: profileErr.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/kelas");
  return { ok: true };
}

export async function updateStudentAccountAction(payload: {
  id: string;
  classId: string;
  classCode: string;
  studentCode: string;
  newPin?: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const studentCode = payload.studentCode.trim().toUpperCase();
  const newPin = (payload.newPin ?? "").trim();

  if (studentCode.length < 2) {
    return { ok: false, error: "Kode siswa minimal 2 karakter." };
  }
  if (newPin.length > 0 && newPin.length < MIN_PIN_LENGTH) {
    return {
      ok: false,
      error: `PIN baru minimal ${MIN_PIN_LENGTH} karakter.`,
    };
  }

  const email = buildSiswaEmail(payload.classCode, studentCode);
  const admin = createAdminSupabaseClient();

  const authUpdate: {
    email: string;
    email_confirm: boolean;
    password?: string;
    app_metadata: { role: string; code: string };
  } = {
    email,
    email_confirm: true,
    app_metadata: { role: "siswa", code: studentCode },
  };
  if (newPin.length > 0) {
    authUpdate.password = newPin;
  }

  const { error: authErr } = await admin.auth.admin.updateUserById(
    payload.id,
    authUpdate
  );
  if (authErr) {
    return { ok: false, error: authErr.message };
  }

  const { error: profileErr } = await admin
    .from("users")
    .update({
      code: studentCode,
      class_id: payload.classId,
    })
    .eq("id", payload.id)
    .eq("role", "siswa");

  if (profileErr) {
    return { ok: false, error: profileErr.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/kelas");
  return { ok: true };
}

export async function deleteStudentAccountAction(
  userId: string
): Promise<{ ok: boolean; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const admin = createAdminSupabaseClient();
  const { data: target } = await admin
    .from("users")
    .select("id, role")
    .eq("id", userId)
    .maybeSingle();

  if (!target || target.role !== "siswa") {
    return { ok: false, error: "Akun siswa tidak ditemukan." };
  }

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/kelas");
  revalidatePath("/admin/analisis");
  return { ok: true };
}

export async function createValidatorAccountAction(payload: {
  code: string;
  expertType: ExpertType;
  password: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const code = payload.code.trim().toUpperCase();
  const password = payload.password.trim();

  if (code.length < 3) {
    return { ok: false, error: "Kode validator minimal 3 karakter." };
  }
  if (payload.expertType !== "materi" && payload.expertType !== "media") {
    return { ok: false, error: "Bidang keahlian harus Materi atau Media." };
  }
  if (password.length < MIN_PIN_LENGTH) {
    return {
      ok: false,
      error: `Kata sandi validator minimal ${MIN_PIN_LENGTH} karakter.`,
    };
  }

  const email = buildValidatorEmail(code);
  const admin = createAdminSupabaseClient();

  const { data: created, error: authErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { role: "validator", code },
  });

  if (authErr || !created.user) {
    return {
      ok: false,
      error: authErr?.message ?? "Gagal membuat akun auth validator.",
    };
  }

  const { error: profileErr } = await admin.from("users").insert({
    id: created.user.id,
    role: "validator",
    code,
    class_id: null,
    expert_type: payload.expertType,
  });

  if (profileErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { ok: false, error: profileErr.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/kelas");
  return { ok: true };
}

export async function updateValidatorAccountAction(payload: {
  id: string;
  code: string;
  expertType: ExpertType;
  newPassword?: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const code = payload.code.trim().toUpperCase();
  const newPassword = (payload.newPassword ?? "").trim();

  if (code.length < 3) {
    return { ok: false, error: "Kode validator minimal 3 karakter." };
  }
  if (payload.expertType !== "materi" && payload.expertType !== "media") {
    return { ok: false, error: "Bidang keahlian harus Materi atau Media." };
  }
  if (newPassword.length > 0 && newPassword.length < MIN_PIN_LENGTH) {
    return {
      ok: false,
      error: `Kata sandi baru minimal ${MIN_PIN_LENGTH} karakter.`,
    };
  }

  const email = buildValidatorEmail(code);
  const admin = createAdminSupabaseClient();

  const authUpdate: {
    email: string;
    email_confirm: boolean;
    password?: string;
    app_metadata: { role: string; code: string };
  } = {
    email,
    email_confirm: true,
    app_metadata: { role: "validator", code },
  };
  if (newPassword.length > 0) {
    authUpdate.password = newPassword;
  }

  const { error: authErr } = await admin.auth.admin.updateUserById(
    payload.id,
    authUpdate
  );
  if (authErr) {
    return { ok: false, error: authErr.message };
  }

  const { error: profileErr } = await admin
    .from("users")
    .update({
      code,
      expert_type: payload.expertType,
    })
    .eq("id", payload.id)
    .eq("role", "validator");

  if (profileErr) {
    return { ok: false, error: profileErr.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/kelas");
  return { ok: true };
}

export async function deleteValidatorAccountAction(
  userId: string
): Promise<{ ok: boolean; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const admin = createAdminSupabaseClient();
  const { data: target } = await admin
    .from("users")
    .select("id, role")
    .eq("id", userId)
    .maybeSingle();

  if (!target || target.role !== "validator") {
    return { ok: false, error: "Akun validator tidak ditemukan." };
  }

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/kelas");
  revalidatePath("/admin/analisis");
  return { ok: true };
}

export async function purgeStudentResearchDataAction(
  confirmation: string
): Promise<{ ok: boolean; deletedUsers?: number; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  if (confirmation.trim() !== "HAPUS DATA PENELITIAN") {
    return {
      ok: false,
      error: 'Ketik tepat "HAPUS DATA PENELITIAN" untuk konfirmasi.',
    };
  }

  const admin = createAdminSupabaseClient();
  const { data: students } = await admin
    .from("users")
    .select("id")
    .eq("role", "siswa");

  let deleted = 0;
  for (const s of students ?? []) {
    const { error } = await admin.auth.admin.deleteUser(s.id);
    if (!error) deleted += 1;
  }

  revalidatePath("/admin/kelas");
  revalidatePath("/admin/analisis");
  return { ok: true, deletedUsers: deleted };
}

export async function updateTestSetAction(payload: {
  type: TestType;
  isOpen: boolean;
  durationMin: number | null;
  questionIds?: string[];
}): Promise<{ ok: boolean; error?: string }> {
  await requireSessionUser(["admin"]);
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const admin = createAdminSupabaseClient();
  const updateBody: {
    type: TestType;
    is_open: boolean;
    duration_min: number | null;
    question_ids?: string[];
  } = {
    type: payload.type,
    is_open: payload.isOpen,
    duration_min: payload.durationMin,
  };

  if (payload.questionIds) {
    updateBody.question_ids = payload.questionIds;
  }

  const { error } = await admin
    .from("test_sets")
    .upsert(updateBody, { onConflict: "type" });

  if (error) return { ok: false, error: error.message };

  // Sesuai spec bagian 8: pretest dan posttest memakai 20 soal yang sama
  if (
    payload.questionIds &&
    (payload.type === "pretest" || payload.type === "posttest")
  ) {
    const pairType: TestType =
      payload.type === "pretest" ? "posttest" : "pretest";
    const { data: existingPair } = await admin
      .from("test_sets")
      .select("is_open, duration_min")
      .eq("type", pairType)
      .maybeSingle();

    await admin.from("test_sets").upsert(
      {
        type: pairType,
        question_ids: payload.questionIds,
        is_open: existingPair?.is_open ?? false,
        duration_min: existingPair?.duration_min ?? payload.durationMin,
      },
      { onConflict: "type" }
    );
  }

  revalidatePath("/admin/tes");
  return { ok: true };
}

export interface AdminAnalyticsPayload {
  configured: boolean;
  itemAnalysis: {
    number: number;
    indicator: string;
    level: string;
    key: string;
    validity: ReturnType<typeof calculatePointBiserialValidity>;
    difficulty: ReturnType<typeof calculateDifficulty>;
    discrimination: ReturnType<typeof calculateDiscrimination>;
    distractors: ReturnType<typeof calculateDistractorEffectiveness>;
  }[];
  kr20: ReturnType<typeof calculateKR20>;
  tryoutParticipantCount: number;
  studentRows: {
    code: string;
    classCode: string;
    pretest: number | null;
    posttest: number | null;
    nGain: number | null;
    nGainCategory: string;
    aiQuestionCount: number;
  }[];
  tTest: ReturnType<typeof calculateOneSampleTTest>;
  shapiroWilk: ReturnType<typeof calculateShapiroWilk>;
  validationMateri: {
    validatorCount: number;
    totalScore: number;
    maxScore: number;
    result: ReturnType<typeof calculateFeasibilityOrResponse>;
  };
  validationMedia: {
    validatorCount: number;
    totalScore: number;
    maxScore: number;
    result: ReturnType<typeof calculateFeasibilityOrResponse>;
  };
  surveySummary: {
    respondentCount: number;
    totalScore: number;
    maxScore: number;
    result: ReturnType<typeof calculateFeasibilityOrResponse>;
  };
  aiUsage: {
    totalQuestions: number;
    activeStudentCount: number;
    reportedCount: number;
    recentLogs: {
      id: string;
      userCode: string;
      pageSlug: string;
      question: string;
      answer: string;
      reported: boolean;
      createdAt: string;
    }[];
  };
}

export async function getAdminAnalyticsData(): Promise<AdminAnalyticsPayload> {
  await requireSessionUser(["admin"]);

  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      itemAnalysis: [],
      kr20: calculateKR20([]),
      tryoutParticipantCount: 0,
      studentRows: [],
      tTest: calculateOneSampleTTest([]),
      shapiroWilk: calculateShapiroWilk([]),
      validationMateri: {
        validatorCount: 0,
        totalScore: 0,
        maxScore: 0,
        result: calculateFeasibilityOrResponse(0, 0, "Valid"),
      },
      validationMedia: {
        validatorCount: 0,
        totalScore: 0,
        maxScore: 0,
        result: calculateFeasibilityOrResponse(0, 0, "Valid"),
      },
      surveySummary: {
        respondentCount: 0,
        totalScore: 0,
        maxScore: 0,
        result: calculateFeasibilityOrResponse(0, 0, "Praktis"),
      },
      aiUsage: {
        totalQuestions: 0,
        activeStudentCount: 0,
        reportedCount: 0,
        recentLogs: [],
      },
    };
  }

  const admin = createAdminSupabaseClient();

  const [
    { data: tryoutQuestions },
    { data: testSets },
    { data: attempts },
    { data: answers },
    { data: students },
    { data: validations },
    { data: surveys },
    { data: aiLogs },
  ] = await Promise.all([
    admin
      .from("questions")
      .select("id, number, indicator, level, key")
      .eq("bank", "tryout")
      .order("number", { ascending: true }),
    admin.from("test_sets").select("id, type"),
    admin
      .from("attempts")
      .select("id, user_id, test_set_id, submitted_at, score")
      .not("submitted_at", "is", null),
    admin.from("answers").select("attempt_id, question_id, choice, is_correct"),
    admin
      .from("users")
      .select("id, code, classes(code)")
      .eq("role", "siswa")
      .order("code", { ascending: true }),
    admin.from("validations").select("validator_id, type, score"),
    admin.from("survey_responses").select("user_id, score"),
    admin
      .from("ai_logs")
      .select("id, user_id, page_slug, question, answer, reported, created_at, users(code, role)")
      .order("created_at", { ascending: false })
      .limit(300),
  ]);

  const testSetByType = new Map<string, string>();
  for (const ts of testSets ?? []) {
    testSetByType.set(ts.type, ts.id);
  }

  // 1. Analisis butir dari set tryout
  const tryoutSetId = testSetByType.get("tryout");
  const tryoutAttempts = (attempts ?? []).filter(
    (a) => a.test_set_id === tryoutSetId
  );
  const answerByAttempt = new Map<
    string,
    Map<string, { choice: string | null; is_correct: boolean }>
  >();

  for (const ans of answers ?? []) {
    if (!answerByAttempt.has(ans.attempt_id)) {
      answerByAttempt.set(ans.attempt_id, new Map());
    }
    answerByAttempt.get(ans.attempt_id)!.set(ans.question_id, {
      choice: ans.choice,
      is_correct: Boolean(ans.is_correct),
    });
  }

  const questionsList = tryoutQuestions ?? [];
  const matrix: (0 | 1)[][] = tryoutAttempts.map((att) => {
    const map = answerByAttempt.get(att.id);
    return questionsList.map((q) => (map?.get(q.id)?.is_correct ? 1 : 0));
  });
  const totalCorrectPerStudent = matrix.map((row) =>
    row.reduce<number>((acc, v) => acc + v, 0)
  );

  const itemAnalysis = questionsList.map((q, qIdx) => {
    const itemScores = matrix.map((row) => row[qIdx]);
    const choices = tryoutAttempts.map(
      (att) => answerByAttempt.get(att.id)?.get(q.id)?.choice ?? null
    );

    return {
      number: q.number,
      indicator: q.indicator,
      level: q.level,
      key: q.key,
      validity: calculatePointBiserialValidity(
        itemScores,
        totalCorrectPerStudent
      ),
      difficulty: calculateDifficulty(itemScores),
      discrimination: calculateDiscrimination(
        itemScores,
        totalCorrectPerStudent
      ),
      distractors: calculateDistractorEffectiveness(
        choices,
        ["A", "B", "C", "D", "E"],
        q.key
      ),
    };
  });

  const kr20 = calculateKR20(matrix);

  // 2. Pretest, Posttest, N-Gain, t-test, Shapiro-Wilk
  const preSetId = testSetByType.get("pretest");
  const postSetId = testSetByType.get("posttest");

  const preByUser = new Map<string, number>();
  const postByUser = new Map<string, number>();
  for (const att of attempts ?? []) {
    if (att.score === null || att.score === undefined) continue;
    const numericScore = Number(att.score);
    if (att.test_set_id === preSetId) preByUser.set(att.user_id, numericScore);
    if (att.test_set_id === postSetId)
      postByUser.set(att.user_id, numericScore);
  }

  const aiCountByUser = new Map<string, number>();
  for (const log of aiLogs ?? []) {
    aiCountByUser.set(log.user_id, (aiCountByUser.get(log.user_id) ?? 0) + 1);
  }

  const studentRows = (students ?? []).map((s) => {
    const cls = Array.isArray(s.classes) ? s.classes[0] : s.classes;
    const pre = preByUser.get(s.id) ?? null;
    const post = postByUser.get(s.id) ?? null;
    const gain =
      pre !== null && post !== null ? calculateNGain(pre, post) : null;

    return {
      code: s.code,
      classCode: cls?.code ?? "-",
      pretest: pre,
      posttest: post,
      nGain: gain?.nGain ?? null,
      nGainCategory: gain?.category ?? "-",
      aiQuestionCount: aiCountByUser.get(s.id) ?? 0,
    };
  });

  const postScores = studentRows
    .map((r) => r.posttest)
    .filter((v): v is number => v !== null);

  const tTest = calculateOneSampleTTest(postScores, 80, 0.05);
  const shapiroWilk = calculateShapiroWilk(postScores);

  // 3. Validasi Ahli Materi (maks 108/validator) & Ahli Media (maks 104/validator)
  const materiRows = (validations ?? []).filter((v) => v.type === "materi");
  const materiValidators = new Set(materiRows.map((v) => v.validator_id));
  const materiTotal = materiRows.reduce((acc, v) => acc + Number(v.score), 0);
  const materiMax = materiValidators.size * 108;

  const mediaRows = (validations ?? []).filter((v) => v.type === "media");
  const mediaValidators = new Set(mediaRows.map((v) => v.validator_id));
  const mediaTotal = mediaRows.reduce((acc, v) => acc + Number(v.score), 0);
  const mediaMax = mediaValidators.size * 104;

  // 4. Angket Siswa (maks 72/siswa)
  const surveyUsers = new Set((surveys ?? []).map((s) => s.user_id));
  const surveyTotal = (surveys ?? []).reduce(
    (acc, s) => acc + Number(s.score),
    0
  );
  const surveyMax = surveyUsers.size * 72;

  return {
    configured: true,
    itemAnalysis,
    kr20,
    tryoutParticipantCount: tryoutAttempts.length,
    studentRows,
    tTest,
    shapiroWilk,
    validationMateri: {
      validatorCount: materiValidators.size,
      totalScore: materiTotal,
      maxScore: materiMax,
      result: calculateFeasibilityOrResponse(materiTotal, materiMax, "Valid"),
    },
    validationMedia: {
      validatorCount: mediaValidators.size,
      totalScore: mediaTotal,
      maxScore: mediaMax,
      result: calculateFeasibilityOrResponse(mediaTotal, mediaMax, "Valid"),
    },
    surveySummary: {
      respondentCount: surveyUsers.size,
      totalScore: surveyTotal,
      maxScore: surveyMax,
      result: calculateFeasibilityOrResponse(surveyTotal, surveyMax, "Praktis"),
    },
    aiUsage: {
      totalQuestions: (aiLogs ?? []).length,
      activeStudentCount: studentRows.filter((s) => s.aiQuestionCount > 0)
        .length,
      reportedCount: (aiLogs ?? []).filter((l) => Boolean(l.reported)).length,
      recentLogs: (aiLogs ?? []).slice(0, 50).map((l) => {
        const u = Array.isArray(l.users) ? l.users[0] : l.users;
        const parsedSlug = parseSessionFromPageSlug(l.page_slug);
        return {
          id: l.id,
          userCode: u?.code ?? "ANON",
          pageSlug: parsedSlug.pageContext,
          question: l.question,
          answer: l.answer,
          reported: Boolean(l.reported),
          createdAt: l.created_at,
        };
      }),
    },
  };
}
