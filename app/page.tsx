import Link from "next/link";
import Container from "@/app/components/Container";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function toInt(value: string | string[] | undefined, fallback: number) {
  const v = Array.isArray(value) ? value[0] : value;
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const q = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim() ?? "";
  const page = toInt(params.page, 1);
  const pageSize = 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("posts")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (q) {
    query = query.or(`title.ilike.%${q}%,body.ilike.%${q}%`);
  }

  const { data: posts, count, error } = await query;
  if (error) throw error;

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / pageSize));

  return (
    <main className="py-10">
      <Container>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">All posts</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Search and browse posts. Newest first.
            </p>
          </div>

          <form className="flex gap-2" action="/" method="get">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search posts..."
              className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-300 dark:border-zinc-800 dark:bg-black dark:focus:border-zinc-700"
            />
            <button
              type="submit"
              className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-black dark:hover:bg-white"
            >
              Search
            </button>
          </form>

          <div className="grid gap-4">
            {(posts ?? []).map((post: any) => (
              <Link
                key={post.id}
                href={`/posts/${post.id}`}
                className="group rounded-2xl border border-zinc-200 bg-white p-5 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-black dark:hover:bg-zinc-950"
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold tracking-tight group-hover:underline">
                      {post.title ?? "Untitled post"}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-zinc-600 dark:text-zinc-400">
                      {post.summary ?? post.body ?? "No content yet."}
                    </p>
                    <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-500">
                      {post.created_at
                        ? new Date(post.created_at).toLocaleString()
                        : ""}
                    </p>
                  </div>
                  {post.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.image_url}
                      alt=""
                      className="hidden h-20 w-28 flex-none rounded-xl object-cover sm:block"
                    />
                  ) : null}
                </div>
              </Link>
            ))}

            {posts?.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-black dark:text-zinc-400">
                No posts found.
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3">
            <Link
              href={`/?q=${encodeURIComponent(q)}&page=${Math.max(1, page - 1)}`}
              aria-disabled={page <= 1}
              className={`rounded-xl px-3 py-2 text-sm ${
                page <= 1
                  ? "pointer-events-none text-zinc-400"
                  : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
              }`}
            >
              Previous
            </Link>
            <div className="text-sm text-zinc-600 dark:text-zinc-400">
              Page {page} of {totalPages}
            </div>
            <Link
              href={`/?q=${encodeURIComponent(q)}&page=${Math.min(
                totalPages,
                page + 1,
              )}`}
              aria-disabled={page >= totalPages}
              className={`rounded-xl px-3 py-2 text-sm ${
                page >= totalPages
                  ? "pointer-events-none text-zinc-400"
                  : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
              }`}
            >
              Next
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
