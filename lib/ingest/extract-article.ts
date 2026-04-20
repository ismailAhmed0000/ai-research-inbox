import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";

export async function extractArticleContent(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch article URL");

  const html = await response.text();
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const parsed = reader.parse();

  if (!parsed?.textContent) throw new Error("Could not extract article content");

  return {
    title: parsed.title || "Untitled Article",
    rawContent: parsed.textContent.trim(),
  };
}