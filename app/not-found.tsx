import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12">
      <h1 className="text-2xl font-semibold">Document not found</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-300">
        The requested item does not exist or you do not have access.
      </p>
      <Link href="/dashboard" className="underline">
        Back to dashboard
      </Link>
    </div>
  );
}
