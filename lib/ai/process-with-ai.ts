import { z } from "zod";
import { genAI } from "@/lib/ai/gemini";
import { AIOutput } from "@/types/backend";

const aiOutputSchema = z.object({
  summary: z.string().min(1),
  keyPoints: z.array(z.string()).min(1),
  tags: z.array(z.string()).min(1),
  chunks: z.array(z.string()).min(1),
});

function parseJsonPayload(input: string) {
  const clean = input.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  return JSON.parse(clean);
}

export async function processWithAI(rawContent: string): Promise<AIOutput> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
Return ONLY valid JSON with this shape:
{
  "summary": "string",
  "keyPoints": ["string"],
  "tags": ["string"],
  "chunks": ["string"]
}

Rules:
- summary: max 120 words
- keyPoints: 5-10 bullets
- tags: 3-8 short tags
- chunks: meaningful semantic chunks for retrieval

Content:
"""${rawContent}"""
`;

  const response = await model.generateContent(prompt);
  const text = response.response.text().trim();

  try {
    return aiOutputSchema.parse(parseJsonPayload(text));
  } catch {
    const retry = await model.generateContent(
      `Your last response was invalid. Return ONLY valid JSON matching the schema.\n\n${prompt}`
    );
    const retryText = retry.response.text().trim();
    return aiOutputSchema.parse(parseJsonPayload(retryText));
  }
}