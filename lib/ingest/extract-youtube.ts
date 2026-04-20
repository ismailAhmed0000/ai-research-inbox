import { YoutubeTranscript } from "youtube-transcript";

export async function extractYouTubeContent(url: string) {
  const transcript = await YoutubeTranscript.fetchTranscript(url);
  if (!transcript.length) throw new Error("No transcript found for this video");

  const rawContent = transcript.map((t) => t.text).join(" ").trim();

  return {
    title: "YouTube Video",
    rawContent,
  };
}