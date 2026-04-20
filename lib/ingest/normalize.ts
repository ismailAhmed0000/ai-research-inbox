import { detectSourceType } from "@/lib/ingest/detect-source";
import { extractArticleContent } from "@/lib/ingest/extract-article";
import { extractYouTubeContent } from "@/lib/ingest/extract-youtube";
import { NormalizedContent } from "@/types/backend";

export async function normalizeInput(input: string): Promise<NormalizedContent> {
  const sourceType = detectSourceType(input);

  if (sourceType === "text") {
    return {
      sourceType,
      sourceUrl: null,
      title: "Text Note",
      rawContent: input.trim(),
    };
  }

  if (sourceType === "article") {
    const article = await extractArticleContent(input.trim());
    return { sourceType, sourceUrl: input.trim(), ...article };
  }

  const yt = await extractYouTubeContent(input.trim());
  return { sourceType, sourceUrl: input.trim(), ...yt };
}