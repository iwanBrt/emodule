"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function getUserProgressSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("progress")
    .select("item_slug")
    .eq("user_id", user.id);

  return (data ?? []).map((row) => row.item_slug);
}

export async function toggleProgressAction(
  itemSlug: string,
  completed: boolean,
  revalidateTarget = "/"
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sesi tidak ditemukan. Silakan masuk kembali." };
  }

  if (completed) {
    const { error } = await supabase.from("progress").upsert(
      {
        user_id: user.id,
        item_slug: itemSlug,
        completed_at: new Date().toISOString(),
      },
      { onConflict: "user_id,item_slug" }
    );
    if (error) {
      return { ok: false, error: error.message };
    }
  } else {
    const { error } = await supabase
      .from("progress")
      .delete()
      .eq("user_id", user.id)
      .eq("item_slug", itemSlug);
    if (error) {
      return { ok: false, error: error.message };
    }
  }

  revalidatePath("/");
  revalidatePath(revalidateTarget);
  return { ok: true };
}
