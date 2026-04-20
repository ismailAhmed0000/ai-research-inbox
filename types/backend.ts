export type SourceType = "youtube" | "article" | "text";

export type IngestInput ={
    input:string;
};

export type AIOutput ={
    summary:string;
    keyPoints:string[];
    tags:string[];
    chunks:string[];
};

export type NormalizedContent = {
    sourceType: SourceType;
    sourceUrl: string | null;
    title: string;
    rawContent: string;
  };