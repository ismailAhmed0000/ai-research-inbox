import { supabaseAdmin } from "@/lib/supabase/admin";

export async function upsertTagsAndLinks(userId: string, documentId: string, tags: string[]) {
  const normalized = [...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))];

  for (const tag of normalized) {
    const { data: tagRow, error: tagError } = await supabaseAdmin
      .from("tags")
      .upsert(
        { user_id: userId, name: tag, normalized_name: tag },
        { onConflict: "user_id,normalized_name" }
      )
      .select("id")
      .single();

    if (tagError) throw tagError;

    const { error: linkError } = await supabaseAdmin
      .from("document_tags")
      .upsert({ document_id: documentId, tag_id: tagRow.id }, { onConflict: "document_id,tag_id" });

    if (linkError) throw linkError;
  }
}