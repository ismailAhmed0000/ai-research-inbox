import { SupabaseClient } from "@supabase/supabase-js";
import { embedTexts } from "@/lib/ai/embeddings";
import { SearchResult } from "@/types/backend";

type GenericClient = SupabaseClient;

type MatchChunkRow = {
  chunk_id: string;
  document_id: string;
  chunk_text: string;
  similarity: number;
};

export async function search(
  supabase: GenericClient,
  query: string
): Promise<SearchResult[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  const [queryVector] = await embedTexts([cleanQuery]);
  const { data, error } = await supabase.rpc("match_document_chunks", {
    query_embedding: queryVector,
    match_count: 10,
  });

  if (error) throw error;
  const matches = (data ?? []) as MatchChunkRow[];
  if (!matches.length) return [];

  const documentIds = [...new Set(matches.map((row) => row.document_id))];
  const { data: docs, error: docsError } = await supabase
    .from("documents")
    .select("id,title,summary")
    .in("id", documentIds);

  if (docsError) throw docsError;

  const { data: links, error: linksError } = await supabase
    .from("document_tags")
    .select("document_id,tag:tags(name)")
    .in("document_id", documentIds);

  if (linksError) throw linksError;

  const docMap = new Map((docs ?? []).map((doc) => [doc.id, doc]));
  const tagMap = new Map<string, string[]>();

  for (const row of links ?? []) {
    const current = tagMap.get(row.document_id) ?? [];
    const tagRow = row.tag as { name: string } | { name: string }[] | null;
    const names = !tagRow
      ? []
      : Array.isArray(tagRow)
        ? tagRow.map((item) => item.name)
        : [tagRow.name];
    tagMap.set(row.document_id, [...current, ...names]);
  }

  return matches.map((row) => {
    const doc = docMap.get(row.document_id);
    return {
      ...row,
      title: doc?.title ?? "Untitled",
      summary: doc?.summary ?? "",
      tags: [...new Set(tagMap.get(row.document_id) ?? [])],
    };
  });
}
