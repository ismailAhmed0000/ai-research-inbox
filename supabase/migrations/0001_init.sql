create extension if not exists vector;

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  source_type text not null check (source_type in ('youtube', 'article', 'text')),
  source_url text,
  raw_content text not null,
  summary text not null,
  key_points jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  normalized_name text not null,
  unique (user_id, normalized_name)
);

create table if not exists public.document_tags (
  document_id uuid not null references public.documents (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (document_id, tag_id)
);

create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  chunk_index int not null,
  chunk_text text not null,
  embedding vector(768) not null
);

create index if not exists idx_documents_user_created_at
  on public.documents (user_id, created_at desc);

create index if not exists idx_document_chunks_document_id
  on public.document_chunks (document_id);

create index if not exists idx_document_chunks_embedding
  on public.document_chunks using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

alter table public.documents enable row level security;
alter table public.tags enable row level security;
alter table public.document_tags enable row level security;
alter table public.document_chunks enable row level security;

drop policy if exists "documents_select_own" on public.documents;
create policy "documents_select_own"
on public.documents for select
using (auth.uid() = user_id);

drop policy if exists "documents_insert_own" on public.documents;
create policy "documents_insert_own"
on public.documents for insert
with check (auth.uid() = user_id);

drop policy if exists "tags_select_own" on public.tags;
create policy "tags_select_own"
on public.tags for select
using (auth.uid() = user_id);

drop policy if exists "tags_insert_own" on public.tags;
create policy "tags_insert_own"
on public.tags for insert
with check (auth.uid() = user_id);

drop policy if exists "document_tags_select_own" on public.document_tags;
create policy "document_tags_select_own"
on public.document_tags for select
using (
  exists (
    select 1
    from public.documents d
    where d.id = document_id
      and d.user_id = auth.uid()
  )
);

drop policy if exists "document_tags_insert_own" on public.document_tags;
create policy "document_tags_insert_own"
on public.document_tags for insert
with check (
  exists (
    select 1
    from public.documents d
    where d.id = document_id
      and d.user_id = auth.uid()
  )
);

drop policy if exists "document_chunks_select_own" on public.document_chunks;
create policy "document_chunks_select_own"
on public.document_chunks for select
using (
  exists (
    select 1
    from public.documents d
    where d.id = document_id
      and d.user_id = auth.uid()
  )
);

drop policy if exists "document_chunks_insert_own" on public.document_chunks;
create policy "document_chunks_insert_own"
on public.document_chunks for insert
with check (
  exists (
    select 1
    from public.documents d
    where d.id = document_id
      and d.user_id = auth.uid()
  )
);

create or replace function public.match_document_chunks(
  query_embedding vector(768),
  match_count int default 10
)
returns table (
  chunk_id uuid,
  document_id uuid,
  chunk_text text,
  similarity float
)
language sql
stable
as $$
  select
    dc.id as chunk_id,
    dc.document_id,
    dc.chunk_text,
    1 - (dc.embedding <=> query_embedding) as similarity
  from public.document_chunks dc
  join public.documents d on d.id = dc.document_id
  where d.user_id = auth.uid()
  order by dc.embedding <=> query_embedding
  limit match_count
$$;
