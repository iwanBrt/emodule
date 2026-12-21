import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(filename) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;

  const content = fs.readFileSync(fullPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const rawValue = line.slice(eqIndex + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

/**
 * Mengurai 40 soal bank tryout langsung dari Lampiran B SPEC_emodul_kesetimbangan.md.
 * Hanya dijalankan di server/CLI (tidak pernah masuk bundle klien).
 */
function parseTryoutQuestionsFromSpec() {
  const specPath = path.resolve(process.cwd(), "SPEC_emodul_kesetimbangan.md");
  const content = fs.readFileSync(specPath, "utf8");
  const startIdx = content.indexOf("## Lampiran B.");
  const endIdx = content.indexOf("## Lampiran C.");
  if (startIdx === -1 || endIdx === -1) {
    throw new Error("Bagian Lampiran B tidak ditemukan di SPEC_emodul_kesetimbangan.md.");
  }

  const section = content.slice(startIdx, endIdx);
  const blocks = section.split(/\n(?=\*\*\d+\*\*\s*\|)/g);
  const questions = [];

  for (const block of blocks) {
    const lines = block
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 7) continue;

    const headerMatch = lines[0].match(
      /^\*\*(\d+)\*\*\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*kunci\s+([A-E])/i
    );
    if (!headerMatch) continue;

    const number = Number(headerMatch[1]);
    const indicator = headerMatch[2].trim();
    const level = headerMatch[3].trim();
    const key = headerMatch[4].trim().toUpperCase();
    const stem = lines[1];
    const options = [];

    for (const optLine of lines.slice(2)) {
      const optMatch = optLine.match(/^-\s*([A-E])\.\s*(.+)$/);
      if (optMatch) {
        options.push({ label: optMatch[1], text: optMatch[2].trim() });
      }
    }

    if (options.length === 5) {
      questions.push({
        bank: "tryout",
        number,
        indicator,
        level,
        stem,
        options,
        key,
        explanation: null,
      });
    }
  }

  return questions;
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const secretKey = (
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
)?.trim();

if (!supabaseUrl || !secretKey) {
  console.error(
    "Gagal menjalankan seed: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SECRET_KEY wajib diisi di .env.local."
  );
  process.exit(1);
}

const admin = createClient(supabaseUrl, secretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function ensureAuthUser({ email, password, role, code }) {
  const { data: listData, error: listError } =
    await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });

  if (listError) {
    throw new Error(`Gagal membaca daftar auth.users: ${listError.message}`);
  }

  const existing = listData.users.find(
    (u) => u.email?.toLowerCase() === email.toLowerCase()
  );

  if (existing) {
    const { data, error } = await admin.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      app_metadata: { role, code },
    });
    if (error) {
      throw new Error(`Gagal memperbarui user ${email}: ${error.message}`);
    }
    return data.user.id;
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { role, code },
  });

  if (error || !data.user) {
    throw new Error(`Gagal membuat user ${email}: ${error?.message}`);
  }

  return data.user.id;
}

async function main() {
  console.log("Menjalankan seed E-Modul (kelas, akun 3 peran, & 40 soal tryout)...");

  const { data: kelas, error: classError } = await admin
    .from("classes")
    .upsert(
      {
        code: "XI-IPA-1",
        name: "XI IPA 1",
        school_year: "2026/2027",
      },
      { onConflict: "code" }
    )
    .select("id, code")
    .single();

  if (classError || !kelas) {
    throw new Error(`Gagal upsert kelas contoh: ${classError?.message}`);
  }

  const accounts = [
    {
      email: "admin01@admin.emodul.local",
      password: process.env.SEED_ADMIN_PASSWORD ?? "Admin#2026",
      role: "admin",
      code: "ADMIN01",
      class_id: null,
      expert_type: null,
    },
    {
      email: "val-materi-01@validator.emodul.local",
      password: process.env.SEED_VALIDATOR_PASSWORD ?? "ValMat#2026",
      role: "validator",
      code: "VAL-MATERI-01",
      class_id: null,
      expert_type: "materi",
    },
    {
      email: "val-media-01@validator.emodul.local",
      password: process.env.SEED_VALIDATOR_MEDIA_PASSWORD ?? "ValMed#2026",
      role: "validator",
      code: "VAL-MEDIA-01",
      class_id: null,
      expert_type: "media",
    },
    {
      email: "xi-ipa-1.siswa-01@siswa.emodul.local",
      password: process.env.SEED_SISWA_A_PIN ?? "112233",
      role: "siswa",
      code: "SISWA-01",
      class_id: kelas.id,
      expert_type: null,
    },
    {
      email: "xi-ipa-1.siswa-02@siswa.emodul.local",
      password: process.env.SEED_SISWA_B_PIN ?? "445566",
      role: "siswa",
      code: "SISWA-02",
      class_id: kelas.id,
      expert_type: null,
    },
  ];

  const userIdsByCode = {};

  for (const acc of accounts) {
    const userId = await ensureAuthUser(acc);
    userIdsByCode[acc.code] = userId;

    const { error: upsertError } = await admin.from("users").upsert(
      {
        id: userId,
        role: acc.role,
        code: acc.code,
        class_id: acc.class_id,
        expert_type: acc.expert_type,
      },
      { onConflict: "id" }
    );

    if (upsertError) {
      throw new Error(
        `Gagal upsert profil public.users (${acc.code}): ${upsertError.message}`
      );
    }
  }

  // Seed data contoh isolasi RLS Siswa A vs Siswa B
  const siswaAId = userIdsByCode["SISWA-01"];
  const siswaBId = userIdsByCode["SISWA-02"];

  await admin.from("progress").upsert(
    [
      { user_id: siswaAId, item_slug: "materi:konsep-dasar" },
      { user_id: siswaBId, item_slug: "materi:konsep-dasar" },
    ],
    { onConflict: "user_id,item_slug" }
  );

  await admin.from("lkpd_answers").upsert(
    [
      {
        user_id: siswaAId,
        lkpd_no: 2,
        group_name: "Kelompok A",
        members: "SISWA-01",
        data: { p1_q3: "16" },
      },
      {
        user_id: siswaBId,
        lkpd_no: 2,
        group_name: "Kelompok B",
        members: "SISWA-02",
        data: { p1_q3: "Data rahasia Siswa B" },
      },
    ],
    { onConflict: "user_id,lkpd_no" }
  );

  await admin.from("reflections").upsert(
    [
      { user_id: siswaAId, data: { q1: "Refleksi Siswa A" } },
      { user_id: siswaBId, data: { q1: "Refleksi rahasia Siswa B" } },
    ],
    { onConflict: "user_id" }
  );

  // Seed 40 soal tryout Lampiran B ke database
  const tryoutQuestions = parseTryoutQuestionsFromSpec();
  if (tryoutQuestions.length !== 40) {
    throw new Error(
      `Diharapkan 40 soal tryout dari Lampiran B, tetapi terbaca ${tryoutQuestions.length}.`
    );
  }

  const { data: insertedQuestions, error: qError } = await admin
    .from("questions")
    .upsert(tryoutQuestions, { onConflict: "bank,number" })
    .select("id, number")
    .order("number", { ascending: true });

  if (qError || !insertedQuestions) {
    throw new Error(`Gagal upsert 40 soal tryout: ${qError?.message}`);
  }

  const allTryoutIds = insertedQuestions.map((q) => q.id);

  await admin.from("test_sets").upsert(
    [
      {
        type: "tryout",
        question_ids: allTryoutIds,
        is_open: false,
        duration_min: 60,
      },
      {
        type: "pretest",
        question_ids: [],
        is_open: false,
        duration_min: 45,
      },
      {
        type: "posttest",
        question_ids: [],
        is_open: false,
        duration_min: 45,
      },
    ],
    { onConflict: "type" }
  );

  console.log("Seed selesai!");
  console.log(`- Bank tryout : ${insertedQuestions.length} soal (Lampiran B)`);
  console.log("- Admin       : ADMIN01");
  console.log("- Validator   : VAL-MATERI-01 (materi), VAL-MEDIA-01 (media)");
  console.log("- Siswa A     : Kelas XI-IPA-1 | Kode SISWA-01 | PIN 112233");
  console.log("- Siswa B     : Kelas XI-IPA-1 | Kode SISWA-02 | PIN 445566");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
