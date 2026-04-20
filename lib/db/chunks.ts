import { supabaseAdmin } from "@/lib/supabase/admin";

export async function insertChunksWithEmbeddings(
  documentId: string,
  chunks: string[],
  vectors: number[][]
) {
  const rows = chunks.map((chunk, idx) => ({
    document_id: documentId,
    chunk_index: idx,
    chunk_text: chunk,
    embedding: vectors[idx],
  }));

  const { error } = await supabaseAdmin.from("document_chunks").insert(rows);
  if (error) throw error;
}