import { normalizeInput } from "@/lib/ingest/normalize";
import { processWithAI } from "@/lib/ai/process-with-ai";
import { generateEmbeddings } from "@/lib/ai/embeddings";
import { insertDocument } from "@/lib/db/documents";
import { upsertTagsAndLinks } from "@/lib/db/tags";
import { insertChunksWithEmbeddings } from "@/lib/db/chunks";

export async function ingestContent(input: string, userId: string) {
  const normalized = await normalizeInput(input);

  if (normalized.rawContent.length < 50) {
    throw new Error("Not enough content to process");
  }

  const ai = await processWithAI(normalized.rawContent);
  const vectors = await generateEmbeddings(ai.chunks);

  const documentId = await insertDocument({
    userId,
    title: normalized.title,
    sourceType: normalized.sourceType,
    sourceUrl: normalized.sourceUrl,
    rawContent: normalized.rawContent,
    summary: ai.summary,
    keyPoints: ai.keyPoints,
  });

  await upsertTagsAndLinks(userId, documentId, ai.tags);
  await insertChunksWithEmbeddings(documentId, ai.chunks, vectors);

  return { documentId };
}