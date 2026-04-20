import Link from "next/link";
import { AuthPanel } from "@/app/components/auth-panel";

export default async function Home() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-12">
      <h1 className="text-4xl font-semibold tracking-tight">AI Research Inbox</h1>
      <p className="max-w-2xl text-zinc-600 dark:text-zinc-300">
        Save links and notes, process them with AI, and search your own knowledge
        base with semantic retrieval.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/inbox"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
        >
          Add New Content
        </Link>
        <Link
          href="/dashboard"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
        >
          Open Dashboard
        </Link>
      </div>
      <AuthPanel />
      <section className="grid gap-4 md:grid-cols-3">
        {[
          "Ingest YouTube URLs, article links, and plain text",
          "Generate summaries, key points, tags, and embeddings",
          "Search knowledge with natural language queries",
        ].map((item) => (
          <article
            key={item}
            className="rounded-lg border border-zinc-200 p-4 text-sm dark:border-zinc-800"
          >
            {item}
          </article>
        ))}
      </section>
    </div>
  );
}
