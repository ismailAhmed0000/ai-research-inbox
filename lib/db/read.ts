import { SupabaseClient } from "@supabase/supabase-js";
import { DocumentCard, DocumentDetails } from "@/types/backend";

type GenericClient = SupabaseClient;

type TagJoinRow = {
  document_id: string;
  tag: { name: string } | { name: string }[] | null;
};

function buildTagMap(rows: TagJoinRow[]) {
  const tagMap = new Map<string, string[]>();

  for (const row of rows) {
    const current = tagMap.get(row.document_id) ?? [];
    const names = Array.isArray(row.tag)
      ? row.tag.map((item) => item.name)
      : row.tag?.name
        ? [row.tag.name]
        : [];
    tagMap.set(row.document_id, [...current, ...names]);
  }

  return tagMap;
}

export async function listDocuments(
  supabase: GenericClient,
  userId: string,
  tag?: string
): Promise<DocumentCard[]> {
  const { data: docs, error } = await supabase
    .from("documents")
    .select("id,title,summary,source_type,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!docs?.length) return [];

  const docIds = docs.map((doc) => doc.id);
  const { data: links, error: linksError } = await supabase
    .from("document_tags")
    .select("document_id,tag:tags(name)")
    .in("document_id", docIds);

  if (linksError) throw linksError;
  const tagMap = buildTagMap((links ?? []) as TagJoinRow[]);

  const rows = docs.map((doc) => ({
    ...doc,
    tags: [...new Set(tagMap.get(doc.id) ?? [])],
  }));

  if (!tag) return rows as DocumentCard[];

  return rows.filter((doc) => doc.tags.includes(tag)) as DocumentCard[];
}

export async function listUserTags(
  supabase: GenericClient,
  userId: string
): Promise<string[]> {
  const { data, error } = await supabase
    .from("tags")
    .select("name")
    .eq("user_id", userId)
    .order("name", { ascending: true });

  if (error) throw error;
  return [...new Set((data ?? []).map((row) => row.name))];
}

export async function getDocumentDetails(
  supabase: GenericClient,
  userId: string,
  id: string
): Promise<DocumentDetails | null> {
  const { data: doc, error } = await supabase
    .from("documents")
    .select(
      "id,title,source_type,source_url,raw_content,summary,key_points,created_at"
    )
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!doc) return null;

  const { data: tags, error: tagsError } = await supabase
    .from("document_tags")
    .select("tag:tags(name)")
    .eq("document_id", id);

  if (tagsError) throw tagsError;

  const names = (tags ?? []).flatMap((row) => {
    const tagRow = row.tag as { name: string } | { name: string }[] | null;
    if (!tagRow) return [];
    return Array.isArray(tagRow) ? tagRow.map((t) => t.name) : [tagRow.name];
  });

  return {
    ...doc,
    key_points: Array.isArray(doc.key_points) ? doc.key_points : [],
    tags: [...new Set(names)],
  } as DocumentDetails;
}
