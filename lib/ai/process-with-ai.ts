import { z } from "zod";
import { genAI } from "@/lib/ai/gemini";
import { AIOutput } from "@/types/backend";

const aiOutputSchema = z.object({
  summary: z.string().min(1),
  keyPoints: z.array(z.string()).min(1),
  tags: z.array(z.string()).min(1),
  chunks: z.array(z.string()).min(1),
});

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

  const clean = text.replace(/^```json/, "").replace(/```$/, "").trim();
  const parsed = JSON.parse(clean);

  return aiOutputSchema.parse(parsed);
}