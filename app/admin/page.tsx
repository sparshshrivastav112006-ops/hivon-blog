import { redirect } from "next/navigation";
import Container from "@/app/components/Container";
import { getCurrentUserAndRole } from "@/lib/roles";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminDashboardPage() {
  const { user, role } = await getCurrentUserAndRole();
  if (!user) redirect("/login");
  if (role !== "admin") redirect("/");

  const supabase = await createSupabaseServerClient();

  const { data: posts, error: postsError } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (postsError) throw postsError;

  const { data: comments, error: commentsError } = await supabase
    .from("comments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (commentsError) throw commentsError;

  return (
    <main className="py-10">
      <Container>
        <div className="flex flex-col gap-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Admin dashboard
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Latest 50 posts and comments.
            </p>
          </div>

          <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-black">
            <h2 className="text-lg font-semibold tracking-tight">Posts</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs text-zinc-500 dark:text-zinc-500">
                  <tr>
                    <th className="py-2 pr-4">Title</th>
                    <th className="py-2 pr-4">Author</th>
                    <th className="py-2 pr-4">Created</th>
                    <th className="py-2 pr-4">Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {(posts ?? []).map((p: any) => (
                    <tr
                      key={p.id}
                      className="border-t border-zinc-200 dark:border-zinc-800"
                    >
                      <td className="py-3 pr-4">
                        <a
                          href={`/posts/${p.id}`}
                          className="font-medium text-zinc-950 hover:underline dark:text-zinc-50"
                        >
                          {p.title ?? "Untitled"}
                        </a>
                      </td>
                      <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                        {p.author_id ?? ""}
                      </td>
                      <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                        {p.created_at
                          ? new Date(p.created_at).toLocaleString()
                          : ""}
                      </td>
                      <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                        {p.summary ? "yes" : "no"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {posts?.length === 0 ? (
                <div className="py-6 text-sm text-zinc-600 dark:text-zinc-400">
                  No posts.
                </div>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-black">
            <h2 className="text-lg font-semibold tracking-tight">Comments</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs text-zinc-500 dark:text-zinc-500">
                  <tr>
                    <th className="py-2 pr-4">Post</th>
                    <th className="py-2 pr-4">User</th>
                    <th className="py-2 pr-4">Body</th>
                    <th className="py-2 pr-4">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {(comments ?? []).map((c: any) => (
                    <tr
                      key={c.id}
                      className="border-t border-zinc-200 dark:border-zinc-800"
                    >
                      <td className="py-3 pr-4">
                        <a
                          href={`/posts/${c.post_id}`}
                          className="font-medium text-zinc-950 hover:underline dark:text-zinc-50"
                        >
                          {c.post_id ?? ""}
                        </a>
                      </td>
                      <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                        {c.user_id ?? ""}
                      </td>
                      <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                        <div className="max-w-md truncate">{c.body ?? ""}</div>
                      </td>
                      <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                        {c.created_at
                          ? new Date(c.created_at).toLocaleString()
                          : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {comments?.length === 0 ? (
                <div className="py-6 text-sm text-zinc-600 dark:text-zinc-400">
                  No comments.
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}

