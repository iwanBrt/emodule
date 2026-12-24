import { Suspense } from "react";
import type { Metadata } from "next";
import { KelasManager } from "@/components/admin/kelas-manager";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AppShell } from "@/components/layout/app-shell";
import type { ExpertType } from "@/lib/auth/constants";
import { requireSessionUser } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Kelola Kelas, Siswa & Validator",
};

async function AdminKelasContent() {
  const user = await requireSessionUser(["admin"]);
  let classes: {
    id: string;
    code: string;
    name: string;
    school_year: string;
  }[] = [];
  let students: {
    id: string;
    code: string;
    classId: string;
    classCode: string;
  }[] = [];
  let validators: {
    id: string;
    code: string;
    expertType: ExpertType;
  }[] = [];

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabaseClient();
    const [{ data: clsRows }, { data: stuRows }, { data: valRows }] =
      await Promise.all([
        admin
          .from("classes")
          .select("id, code, name, school_year")
          .order("code", { ascending: true }),
        admin
          .from("users")
          .select("id, code, class_id, classes(code)")
          .eq("role", "siswa")
          .order("code", { ascending: true }),
        admin
          .from("users")
          .select("id, code, expert_type")
          .eq("role", "validator")
          .order("code", { ascending: true }),
      ]);

    classes = clsRows ?? [];
    students = (stuRows ?? []).map((s) => {
      const cls = Array.isArray(s.classes) ? s.classes[0] : s.classes;
      return {
        id: s.id,
        code: s.code,
        classId: s.class_id ?? "",
        classCode: cls?.code ?? "-",
      };
    });
    validators = (valRows ?? []).map((v) => ({
      id: v.id,
      code: v.code,
      expertType: v.expert_type === "media" ? "media" : "materi",
    }));
  }

  return (
    <AppShell user={user} activeSection="admin-kelas">
      <div className="space-y-6">
        <AdminPageHeader
          title="Kelas, Akun Siswa & Validator"
          description={
            <>
              Kelola kelas serta buat, ubah, atau hapus akun <strong>Siswa</strong>{" "}
              dan <strong>Validator</strong> (Ahli Materi / Media). Peta kode
              siswa ke nama asli disimpan peneliti di luar sistem.
            </>
          }
        />

        <KelasManager
          classes={classes}
          students={students}
          validators={validators}
        />
      </div>
    </AppShell>
  );
}

export default function AdminKelasPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat pengelolaan akun...
        </div>
      }
    >
      <AdminKelasContent />
    </Suspense>
  );
}
