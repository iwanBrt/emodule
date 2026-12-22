import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { KelasManager } from "@/components/admin/kelas-manager";
import { AppShell } from "@/components/layout/app-shell";
import { requireSessionUser } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Kelola Kelas & Akun Siswa",
};

async function AdminKelasContent() {
  const user = await requireSessionUser(["admin"]);
  let classes: {
    id: string;
    code: string;
    name: string;
    school_year: string;
  }[] = [];
  let students: { id: string; code: string; classCode: string }[] = [];

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabaseClient();
    const [{ data: clsRows }, { data: stuRows }] = await Promise.all([
      admin
        .from("classes")
        .select("id, code, name, school_year")
        .order("code", { ascending: true }),
      admin
        .from("users")
        .select("id, code, classes(code)")
        .eq("role", "siswa")
        .order("code", { ascending: true }),
    ]);

    classes = clsRows ?? [];
    students = (stuRows ?? []).map((s) => {
      const cls = Array.isArray(s.classes) ? s.classes[0] : s.classes;
      return {
        id: s.id,
        code: s.code,
        classCode: cls?.code ?? "-",
      };
    });
  }

  return (
    <AppShell user={user} activeSection="admin">
      <div className="space-y-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Kelas &amp; Akun Siswa
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Peta kode siswa ke nama asli disimpan peneliti di luar sistem.
            </p>
          </div>
          <Link
            href="/admin"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Panel Admin
          </Link>
        </div>

        <KelasManager classes={classes} students={students} />
      </div>
    </AppShell>
  );
}

export default function AdminKelasPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat pengelolaan kelas...
        </div>
      }
    >
      <AdminKelasContent />
    </Suspense>
  );
}
