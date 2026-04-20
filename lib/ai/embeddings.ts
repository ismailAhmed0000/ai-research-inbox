import { genAI } from "@/lib/ai/gemini";

export async function embedTexts(texts: string[]) {
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });

  const vectors: number[][] = [];
  for (const text of texts) {
    const result = await model.embedContent(text);
    vectors.push(result.embedding.values);
  }

  return vectors;
}

export async function generateEmbeddings(chunks: string[]) {
  return embedTexts(chunks);
}