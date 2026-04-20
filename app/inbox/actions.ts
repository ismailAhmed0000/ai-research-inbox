"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ingestContent } from "@/lib/ingest/ingest-content";

export async function ingestContentAction(formData: FormData) {
  const input = String(formData.get("input") || "").trim();
  if (!input) throw new Error("Input is required");

  const supabase = await createServerSupabaseClient();
  const { data: authData, error } = await supabase.auth.getUser();

  if (error || !authData.user) throw new Error("Unauthorized");
  const result = await ingestContent(input, authData.user.id);
  revalidatePath("/inbox");
  revalidatePath("/dashboard");
  revalidatePath(`/item/${result.documentId}`);
}