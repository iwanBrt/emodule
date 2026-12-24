"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface PublicQuestion {
  id: string;
  bank: "tryout" | "kuis" | "latihan" | "evaluasi";
  number: number;
  indicator: string;
  level: string;
  stem: string;
  options: { label: string; text: string }[];
}

export async function getPublicQuestionsByBank(
  bank: PublicQuestion["bank"],
  indicatorPrefix?: string
): Promise<PublicQuestion[]> {
  if (!isSupabaseConfigured()) return [];

  const sessionUser = await getCurrentSessionUser();
  if (!sessionUser) return [];

  // Pilih HANYA kolom publik (tanpa `key` dan `explanation`) di server
  // agar Siswa, Validator (mode inspeksi), dan Admin dapat memuat soal
  // tanpa membocorkan kunci jawaban ke klien.
  const admin = createAdminSupabaseClient();
  let query = admin
    .from("questions")
    .select("id, bank, number, indicator, level, stem, options")
    .eq("bank", bank)
    .order("number", { ascending: true });

  if (indicatorPrefix) {
    query = query.ilike("indicator", `${indicatorPrefix}%`);
  }

  const { data } = await query;
  return (data ?? []) as PublicQuestion[];
}

export async function saveLkpdAction(payload: {
  lkpdNo: 1 | 2 | 3;
  groupName: string;
  members: string;
  data: Record<string, string>;
}): Promise<{ ok: boolean; savedAt?: string; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sesi tidak ditemukan. Silakan masuk ulang." };
  }

  const now = new Date().toISOString();
  const { error } = await supabase.from("lkpd_answers").upsert(
    {
      user_id: user.id,
      lkpd_no: payload.lkpdNo,
      group_name: payload.groupName.trim(),
      members: payload.members.trim(),
      data: payload.data,
      updated_at: now,
    },
    { onConflict: "user_id,lkpd_no" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  await supabase.from("progress").upsert(
    {
      user_id: user.id,
      item_slug: `lkpd:${payload.lkpdNo}`,
      completed_at: now,
    },
    { onConflict: "user_id,item_slug" }
  );

  revalidatePath("/");
  revalidatePath(`/lkpd/${payload.lkpdNo}`);
  return { ok: true, savedAt: now };
}

export async function saveReflectionAction(data: {
  q1: string;
  q2: string;
  q3: string;
  q4: string;
}): Promise<{ ok: boolean; savedAt?: string; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sesi tidak ditemukan. Silakan masuk ulang." };
  }

  const now = new Date().toISOString();
  const { error } = await supabase.from("reflections").upsert(
    {
      user_id: user.id,
      data,
      updated_at: now,
    },
    { onConflict: "user_id" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  await supabase.from("progress").upsert(
    {
      user_id: user.id,
      item_slug: "refleksi",
      completed_at: now,
    },
    { onConflict: "user_id,item_slug" }
  );

  revalidatePath("/");
  revalidatePath("/refleksi");
  return { ok: true, savedAt: now };
}

/**
 * Penilaian 1 butir kuis di server: kunci jawaban & penjelasan tidak pernah dikirim sebelum dijawab.
 */
export async function checkQuizAnswerAction(
  questionId: string,
  choice: string
): Promise<{
  ok: boolean;
  isCorrect?: boolean;
  correctKey?: string;
  explanation?: string | null;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sesi tidak ditemukan." };
  }

  const admin = createAdminSupabaseClient();
  const { data: question, error } = await admin
    .from("questions")
    .select("id, bank, key, explanation")
    .eq("id", questionId)
    .eq("bank", "kuis")
    .maybeSingle<{
      id: string;
      bank: string;
      key: string;
      explanation: string | null;
    }>();

  if (error || !question) {
    return { ok: false, error: "Soal kuis tidak ditemukan." };
  }

  const isCorrect =
    question.key.trim().toUpperCase() === choice.trim().toUpperCase();

  return {
    ok: true,
    isCorrect,
    correctKey: question.key,
    explanation: question.explanation,
  };
}

/**
 * Penilaian evaluasi akhir di server. Skor baru muncul setelah dikirim.
 */
export async function submitEvaluasiAction(
  answers: Record<string, string>
): Promise<{
  ok: boolean;
  score?: number;
  correctCount?: number;
  totalCount?: number;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sesi tidak ditemukan." };
  }

  const admin = createAdminSupabaseClient();
  const { data: questions, error } = await admin
    .from("questions")
    .select("id, key")
    .eq("bank", "evaluasi");

  if (error || !questions || questions.length === 0) {
    return { ok: false, error: "Bank soal evaluasi belum tersedia." };
  }

  let correctCount = 0;
  for (const q of questions) {
    const chosen = answers[q.id];
    if (chosen && chosen.trim().toUpperCase() === q.key.trim().toUpperCase()) {
      correctCount += 1;
    }
  }

  const score = Number(((correctCount / questions.length) * 100).toFixed(2));
  return {
    ok: true,
    score,
    correctCount,
    totalCount: questions.length,
  };
}
