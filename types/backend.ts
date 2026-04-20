export type SourceType = "youtube" | "article" | "text";

export type IngestInput = {
  input: string;
};

export type AIOutput = {
  summary: string;
  keyPoints: string[];
  tags: string[];
  chunks: string[];
};

export type NormalizedContent = {
  sourceType: SourceType;
  sourceUrl: string | null;
  title: string;
  rawContent: string;
};

export type DocumentCard = {
  id: string;
  title: string;
  summary: string;
  source_type: SourceType;
  created_at: string;
  tags: string[];
};

export type DocumentDetails = {
  id: string;
  title: string;
  source_type: SourceType;
  source_url: string | null;
  raw_content: string;
  summary: string;
  key_points: string[];
  created_at: string;
  tags: string[];
};

export type SearchResult = {
  chunk_id: string;
  document_id: string;
  chunk_text: string;
  similarity: number;
  title: string;
  summary: string;
  tags: string[];
};