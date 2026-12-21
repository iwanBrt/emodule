import { Suspense } from "react";
import type { Metadata } from "next";
import { MessageSquareQuote } from "lucide-react";
import { RefleksiForm } from "@/components/activities/refleksi-form";
import { AppShell } from "@/components/layout/app-shell";
import { requireSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Refleksi Siswa",
};

async function RefleksiContent() {
  const user = await requireSessionUser();
  let initialData = { q1: "", q2: "", q3: "", q4: "" };
  let updatedAt: string | null = null;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("reflections")
      .select("data, updated_at")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data?.data) {
      const d = data.data as Record<string, string>;
      initialData = {
        q1: d.q1 ?? "",
        q2: d.q2 ?? "",
        q3: d.q3 ?? "",
        q4: d.q4 ?? "",
      };
      updatedAt = data.updated_at;
    }
  }

  return (
    <AppShell user={user} activeSection="refleksi">
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <MessageSquareQuote className="size-3.5" />
            <span>Penutup Pembelajaran</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Refleksi Belajar Siswa
          </h1>
          <p className="text-base text-muted-foreground">
            Jawablah empat pertanyaan berikut untuk mengevaluasi proses
            belajarmu pada materi Kesetimbangan Kimia.
          </p>
        </section>

        <RefleksiForm initialData={initialData} initialUpdatedAt={updatedAt} />
      </div>
    </AppShell>
  );
}

export default function RefleksiPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center p-6 text-sm text-muted-foreground">
          Memuat halaman refleksi...
        </div>
      }
    >
      <RefleksiContent />
    </Suspense>
  );
}
