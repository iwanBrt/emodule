import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  isValidUserRole,
  type ExpertType,
  type UserRole,
} from "./constants";

export interface SessionUser {
  id: string;
  role: UserRole;
  code: string;
  classId: string | null;
  classCode: string | null;
  className: string | null;
  schoolYear: string | null;
  expertType: ExpertType | null;
}

interface UserProfileRow {
  id: string;
  role: string;
  code: string;
  class_id: string | null;
  expert_type: string | null;
  classes:
    | {
        code: string;
        name: string;
        school_year: string;
      }
    | {
        code: string;
        name: string;
        school_year: string;
      }[]
    | null;
}

const loadCurrentSessionUser = cache(
  async (): Promise<SessionUser | null> => {
    await io();

    if (!isSupabaseConfigured()) {
      return null;
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select(
        "id, role, code, class_id, expert_type, classes(code, name, school_year)"
      )
      .eq("id", user.id)
      .maybeSingle<UserProfileRow>();

    if (profileError || !profile || !isValidUserRole(profile.role)) {
      return null;
    }

    const classInfo = Array.isArray(profile.classes)
      ? profile.classes[0] ?? null
      : profile.classes;

    return {
      id: profile.id,
      role: profile.role,
      code: profile.code,
      classId: profile.class_id,
      classCode: classInfo?.code ?? null,
      className: classInfo?.name ?? null,
      schoolYear: classInfo?.school_year ?? null,
      expertType:
        profile.expert_type === "materi" || profile.expert_type === "media"
          ? profile.expert_type
          : null,
    };
  }
);

export async function getCurrentSessionUser(): Promise<SessionUser | null> {
  return loadCurrentSessionUser();
}

export async function requireSessionUser(
  allowedRoles?: UserRole[]
): Promise<SessionUser> {
  const sessionUser = await getCurrentSessionUser();
  if (!sessionUser) {
    redirect("/masuk");
  }
  if (allowedRoles && !allowedRoles.includes(sessionUser.role)) {
    redirect("/akses-ditolak");
  }
  return sessionUser;
}
