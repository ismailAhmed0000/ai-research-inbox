import Link from "next/link";
import { getUserOrThrow } from "@/lib/auth/get-user";
import { listDocuments, listUserTags } from "@/lib/db/read";
import { search } from "@/lib/search/search";

type DashboardProps = {
  searchParams: Promise<{ q?: string; tag?: string }>;
};

export default async function DashboardPage({ searchParams }: DashboardProps) {
  const { q, tag } = await searchParams;
  const { supabase, user } = await getUserOrThrow();

  const query = q?.trim() ?? "";
  const selectedTag = tag?.trim() ?? "";
  const [tags, documents, searchResults] = await Promise.all([
    listUserTags(supabase, user.id),
    listDocuments(supabase, user.id, selectedTag || undefined),
    query ? search(supabase, query) : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <form className="flex flex-col gap-3 md:flex-row">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Search semantically: e.g. what did I save about RAG?"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="submit"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
        >
          Search
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/dashboard"
          className={`rounded-full border px-3 py-1 text-xs ${
            !selectedTag
              ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
              : "border-zinc-300 dark:border-zinc-700"
          }`}
        >
          All
        </Link>
        {tags.map((tagName) => (
          <Link
            key={tagName}
            href={`/dashboard?tag=${encodeURIComponent(tagName)}`}
            className={`rounded-full border px-3 py-1 text-xs ${
              selectedTag === tagName
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                : "border-zinc-300 dark:border-zinc-700"
            }`}
          >
            {tagName}
          </Link>
        ))}
      </div>

      {query && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium">Semantic Search Results</h2>
          {searchResults.length === 0 ? (
            <p className="text-sm text-zinc-500">No semantic matches found.</p>
          ) : (
            <div className="grid gap-3">
              {searchResults.map((result) => (
                <article
                  key={result.chunk_id}
                  className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Link
                      href={`/item/${result.document_id}`}
                      className="font-medium underline"
                    >
                      {result.title}
                    </Link>
                    <span className="text-xs text-zinc-500">
                      score {result.similarity.toFixed(3)}
                    </span>
                  </div>
                  <p className="line-clamp-3 text-sm text-zinc-600 dark:text-zinc-300">
                    {result.chunk_text}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {result.tags.map((name) => (
                      <span
                        key={`${result.chunk_id}-${name}`}
                        className="rounded-full border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-700"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Saved Content</h2>
        {documents.length === 0 ? (
          <p className="text-sm text-zinc-500">No saved documents yet.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {documents.map((doc) => (
              <article
                key={doc.id}
                className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Link href={`/item/${doc.id}`} className="font-medium underline">
                    {doc.title}
                  </Link>
                  <span className="text-xs uppercase text-zinc-500">
                    {doc.source_type}
                  </span>
                </div>
                <p className="line-clamp-4 text-sm text-zinc-600 dark:text-zinc-300">
                  {doc.summary}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {doc.tags.map((name) => (
                    <span
                      key={`${doc.id}-${name}`}
                      className="rounded-full border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-700"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
