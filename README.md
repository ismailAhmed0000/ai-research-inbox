## AI Research Inbox

AI Research Inbox is a personal knowledge system where users can ingest YouTube
links, article URLs, or raw text and get:

- AI summary
- key points
- auto-generated tags
- semantic chunk embeddings

The app stores everything in Supabase (PostgreSQL + pgvector) and supports
semantic search over saved knowledge.

## Tech Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase Auth + Postgres + pgvector
- Gemini API for summarization/tagging/embeddings

## Environment Variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
GEMINI_API_KEY=<gemini-api-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Database Setup

Run the migration in your Supabase SQL editor:

- `supabase/migrations/0001_init.sql`

This creates:

- `documents`
- `tags`
- `document_tags`
- `document_chunks` with pgvector
- RLS policies + semantic search RPC `match_document_chunks`

## Install and Run

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

- `/` Landing + auth
- `/inbox` Submit URL/text and process with AI
- `/dashboard` Browse documents, filter by tag, semantic search
- `/item/[id]` Full document detail
- `/api/search` Semantic search endpoint
- `/api/documents` List documents endpoint
- `/api/documents/[id]` Document detail endpoint
