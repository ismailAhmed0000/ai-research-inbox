import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { embedTexts } from "@/lib/ai/embeddings";

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "query is required" }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    const { data: authData, error: userError } = await supabase.auth.getUser();
    if (userError || !authData.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [queryVector] = await embedTexts([query]);

    const { data, error } = await supabase.rpc("match_document_chunks", {
      query_embedding: queryVector,
      match_count: 10,
    });

    if (error) throw error;

    return NextResponse.json({ results: data ?? [] });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unexpected error" },
      { status: 500 }
    );
  }
}