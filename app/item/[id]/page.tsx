import { notFound } from "next/navigation";
import { getUserOrThrow } from "@/lib/auth/get-user";
import { getDocumentDetails } from "@/lib/db/read";

type ItemPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ItemPage({ params }: ItemPageProps) {
  const { id } = await params;
  const { supabase, user } = await getUserOrThrow();
  const document = await getDocumentDetails(supabase, user.id, id);

  if (!document) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col gap-6 px-6 py-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-semibold">{document.title}</h1>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-md border border-zinc-300 px-2 py-1 text-xs uppercase dark:border-zinc-700">
            {document.source_type}
          </span>
          {document.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-700"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      <section className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-2 text-lg font-medium">Summary</h2>
        <p className="text-sm leading-6 text-zinc-700 dark:text-zinc-200">
          {document.summary}
        </p>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-2 text-lg font-medium">Key Points</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-200">
          {document.key_points.map((point, index) => (
            <li key={`${index}-${point}`}>{point}</li>
          ))}
        </ul>
      </section>

      {document.source_url && (
        <section className="rounded-lg border border-zinc-200 bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 text-lg font-medium">Source URL</h2>
          <a className="underline" href={document.source_url} target="_blank">
            {document.source_url}
          </a>
        </section>
      )}

      <section className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-2 text-lg font-medium">Original Content</h2>
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-xs leading-5 text-zinc-700 dark:text-zinc-200">
          {document.raw_content}
        </pre>
      </section>
    </div>
  );
}
