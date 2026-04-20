import { SourceType } from "@/types/backend";

export function detectSourceType(input: string): SourceType {
  const value = input.trim();

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (host.includes("youtube.com") || host.includes("youtu.be")) return "youtube";
    return "article";
  } catch {
    return "text";
  }
}