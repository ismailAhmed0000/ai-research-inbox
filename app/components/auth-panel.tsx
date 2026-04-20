import { signInWithMagicLink, signOut } from "@/app/auth/actions";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function AuthPanel() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return (
      <form action={signInWithMagicLink} className="flex w-full max-w-md gap-2">
        <input
          type="email"
          name="email"
          required
          placeholder="you@example.com"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="submit"
          className="rounded-md bg-black px-3 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
        >
          Send Magic Link
        </button>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700">
        {data.user.email}
      </span>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700"
        >
          Sign Out
        </button>
      </form>
    </div>
  );
}
