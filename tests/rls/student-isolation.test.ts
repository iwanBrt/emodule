import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

function loadEnvFile(filename: string) {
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

loadEnvFile(".env.local");
loadEnvFile(".env");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const publishableKey = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)?.trim();

const hasSupabaseEnv = Boolean(supabaseUrl && publishableKey);

describe.skipIf(!hasSupabaseEnv)(
  "RLS: Isolasi data Siswa A vs Siswa B (Supabase live)",
  () => {
    it("membuktikan Siswa A hanya bisa membaca datanya sendiri dan tidak bisa membaca/mengubah data Siswa B", async () => {
      const clientA = createClient(supabaseUrl!, publishableKey!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const clientB = createClient(supabaseUrl!, publishableKey!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      const loginA = await clientA.auth.signInWithPassword({
        email: "xi-ipa-1.siswa-01@siswa.emodul.local",
        password: process.env.SEED_SISWA_A_PIN ?? "112233",
      });
      expect(loginA.error).toBeNull();
      const siswaAId = loginA.data.user!.id;

      const loginB = await clientB.auth.signInWithPassword({
        email: "xi-ipa-1.siswa-02@siswa.emodul.local",
        password: process.env.SEED_SISWA_B_PIN ?? "445566",
      });
      expect(loginB.error).toBeNull();
      const siswaBId = loginB.data.user!.id;

      expect(siswaAId).not.toBe(siswaBId);

      // 1. Siswa A bisa membaca profilnya sendiri, tetapi tidak bisa melihat profil Siswa B
      const ownProfile = await clientA.from("users").select("id, code, role");
      expect(ownProfile.error).toBeNull();
      expect(ownProfile.data?.map((row) => row.id)).toEqual([siswaAId]);

      const otherProfile = await clientA
        .from("users")
        .select("id")
        .eq("id", siswaBId);
      expect(otherProfile.error).toBeNull();
      expect(otherProfile.data).toEqual([]);

      // 2. Siswa A tidak bisa membaca progress, lkpd_answers, atau reflections milik Siswa B
      const otherProgress = await clientA
        .from("progress")
        .select("*")
        .eq("user_id", siswaBId);
      expect(otherProgress.error).toBeNull();
      expect(otherProgress.data).toEqual([]);

      const otherLkpd = await clientA
        .from("lkpd_answers")
        .select("*")
        .eq("user_id", siswaBId);
      expect(otherLkpd.error).toBeNull();
      expect(otherLkpd.data).toEqual([]);

      const otherReflection = await clientA
        .from("reflections")
        .select("*")
        .eq("user_id", siswaBId);
      expect(otherReflection.error).toBeNull();
      expect(otherReflection.data).toEqual([]);

      // 3. Siswa A tidak bisa menulis data atas nama Siswa B
      const spoofInsert = await clientA.from("progress").insert({
        user_id: siswaBId,
        item_slug: "percobaan-ilegal",
      });
      expect(spoofInsert.error).not.toBeNull();

      // 4. Siswa A tidak bisa membaca kunci jawaban pada tabel questions
      const leakedKeys = await clientA.from("questions").select("id, key");
      expect(
        leakedKeys.error !== null || (leakedKeys.data?.length ?? 0) === 0
      ).toBe(true);
    });
  }
);
