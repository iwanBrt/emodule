"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  buildAdminEmail,
  buildSiswaEmail,
  buildValidatorEmail,
  getDefaultHomeForRole,
  type UserRole,
} from "./constants";
import {
  adminLoginSchema,
  siswaLoginSchema,
  validatorLoginSchema,
} from "./schemas";
import { isSafeNextPath } from "./route-guard";
import { getCurrentSessionUser, type SessionUser } from "./session";

export async function getSessionUserClientAction(): Promise<SessionUser | null> {
  return getCurrentSessionUser();
}

export interface AuthActionState {
  error: string | null;
}

async function signInWithRoleCheck(
  email: string,
  password: string,
  expectedRole: UserRole,
  nextPath: string | null
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Koneksi Supabase belum dikonfigurasi. Lengkapi .env.local dengan URL dan kunci Supabase Anda terlebih dahulu.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      error:
        expectedRole === "siswa"
          ? "Kode kelas, kode siswa, atau PIN tidak cocok. Periksa kembali kartu akun Anda."
          : "Kode/email atau kata sandi tidak cocok.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle<{ role: string }>();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      error:
        "Profil akun belum terdaftar di database e-modul. Hubungi peneliti atau admin.",
    };
  }

  if (profile.role !== expectedRole) {
    await supabase.auth.signOut();
    return {
      error: "Akun ini tidak sesuai dengan tab peran yang dipilih.",
    };
  }

  const target =
    isSafeNextPath(nextPath) && nextPath
      ? nextPath
      : getDefaultHomeForRole(expectedRole);

  redirect(target);
}

export async function loginSiswaAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = siswaLoginSchema.safeParse({
    classCode: String(formData.get("classCode") ?? ""),
    studentCode: String(formData.get("studentCode") ?? ""),
    pin: String(formData.get("pin") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data masuk siswa tidak valid.",
    };
  }

  const nextPath = formData.get("next")?.toString() ?? null;
  const email = buildSiswaEmail(
    parsed.data.classCode,
    parsed.data.studentCode
  );

  return signInWithRoleCheck(email, parsed.data.pin, "siswa", nextPath);
}

export async function loginValidatorAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = validatorLoginSchema.safeParse({
    identifier: String(formData.get("identifier") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Data masuk validator tidak valid.",
    };
  }

  const nextPath = formData.get("next")?.toString() ?? null;
  const email = buildValidatorEmail(parsed.data.identifier);

  return signInWithRoleCheck(email, parsed.data.password, "validator", nextPath);
}

export async function loginAdminAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = adminLoginSchema.safeParse({
    identifier: String(formData.get("identifier") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data masuk admin tidak valid.",
    };
  }

  const nextPath = formData.get("next")?.toString() ?? null;
  const email = buildAdminEmail(parsed.data.identifier);

  return signInWithRoleCheck(email, parsed.data.password, "admin", nextPath);
}

export async function logoutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  redirect("/masuk");
}
