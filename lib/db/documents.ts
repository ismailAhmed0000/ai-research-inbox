import { supabaseAdmin } from "@/lib/supabase/admin";

export async function insertDocument(payload: {
  userId: string;
  title: string;
  sourceType: "youtube" | "article" | "text";
  sourceUrl: string | null;
  rawContent: string;
  summary: string;
  keyPoints: string[];
}) {
  const { data, error } = await supabaseAdmin
    .from("documents")
    .insert({
      user_id: payload.userId,
      title: payload.title,
      source_type: payload.sourceType,
      source_url: payload.sourceUrl,
      raw_content: payload.rawContent,
      summary: payload.summary,
      key_points: payload.keyPoints,
    })
    .select("id")
    .single();

  if (error) throw error;
  return data.id as string;
}