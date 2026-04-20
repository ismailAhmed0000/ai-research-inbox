import Link from "next/link";
import { ingestContentAction } from "@/app/inbox/actions";
import { getUserOrThrow } from "@/lib/auth/get-user";
import { listDocuments } from "@/lib/db/read";

export default async function InboxPage() {
  const { supabase, user } = await getUserOrThrow();
  const recent = await listDocuments(supabase, user.id);

  return (
    <div className="flex flex-1 flex-col gap-8 px-6 py-8">
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold">Add New Content</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          Paste a YouTube URL, article link, or plain text. We will extract,
          summarize, tag, and index it for semantic search.
        </p>
      </section>

      <form action={ingestContentAction} className="space-y-3">
        <textarea
          name="input"
          required
          rows={8}
          placeholder="Paste URL or text here..."
          className="w-full rounded-md border border-zinc-300 bg-white p-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="submit"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
        >
          Process Content
        </button>
      </form>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Recent Entries</h2>
          <Link href="/dashboard" className="text-sm underline">
            View All
          </Link>
        </div>
        <div className="grid gap-3">
          {recent.slice(0, 6).map((doc) => (
            <article
              key={doc.id}
              className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="font-medium">{doc.title}</h3>
                <span className="text-xs uppercase text-zinc-500">
                  {doc.source_type}
                </span>
              </div>
              <p className="line-clamp-3 text-sm text-zinc-600 dark:text-zinc-300">
                {doc.summary}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {doc.tags.map((tag) => (
                  <span
                    key={`${doc.id}-${tag}`}
                    className="rounded-full border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
          {recent.length === 0 && (
            <p className="text-sm text-zinc-500">No entries yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
