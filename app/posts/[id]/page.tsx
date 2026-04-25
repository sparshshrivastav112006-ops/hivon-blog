import Link from "next/link";
import Container from "@/app/components/Container";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserAndRole } from "@/lib/roles";
import { addCommentAction } from "@/app/actions/comments";

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: post, error: postError } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .single();
  if (postError) throw postError;

  const { user, role } = await getCurrentUserAndRole();
  const isOwner = !!user && post?.author_id && post.author_id === user.id;
  const canEdit = role === "admin" || (role === "author" && isOwner);

  const { data: comments, error: commentsError } = await supabase
    .from("comments")
    .select("*")
    .eq("post_id", id)
    .order("created_at", { ascending: false });
  if (commentsError) throw commentsError;

  return (
    <main className="py-10">
      <Container>
        <div className="flex flex-col gap-8">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-black">
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-6">
                <div className="min-w-0">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {post.title ?? "Untitled post"}
                  </h1>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                    {post.created_at
                      ? new Date(post.created_at).toLocaleString()
                      : ""}
                  </p>
                </div>
                {canEdit ? (
                  <Link
                    href={`/posts/${id}/edit`}
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-black dark:text-zinc-200 dark:hover:bg-zinc-950"
                  >
                    Edit
                  </Link>
                ) : null}
              </div>

              {post.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.image_url}
                  alt=""
                  className="mt-4 w-full rounded-2xl border border-zinc-200 object-cover dark:border-zinc-800"
                />
              ) : null}

              {post.summary ? (
                <div className="mt-5 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
                    Summary
                  </div>
                  <p className="mt-2 whitespace-pre-wrap leading-7">
                    {post.summary}
                  </p>
                </div>
              ) : null}

              <div className="mt-6 whitespace-pre-wrap text-sm leading-7 text-zinc-800 dark:text-zinc-200">
                {post.body ?? ""}
              </div>
            </div>
          </div>

          <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-black">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-lg font-semibold tracking-tight">Comments</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-500">
                {comments?.length ?? 0} total
              </p>
            </div>

            <form
              action={addCommentAction.bind(null, id)}
              className="mt-4 flex flex-col gap-2"
            >
              <textarea
                name="body"
                required
                rows={3}
                placeholder={user ? "Write a comment..." : "Log in to comment..."}
                disabled={!user}
                className="w-full resize-y rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-300 disabled:opacity-60 dark:border-zinc-800 dark:bg-black dark:focus:border-zinc-700"
              />
              <div className="flex items-center justify-between gap-3">
                {!user ? (
                  <Link
                    href="/login"
                    className="text-sm font-medium text-zinc-950 underline dark:text-zinc-50"
                  >
                    Log in
                  </Link>
                ) : (
                  <div />
                )}
                <button
                  type="submit"
                  disabled={!user}
                  className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-black dark:hover:bg-white"
                >
                  Post comment
                </button>
              </div>
            </form>

            <div className="mt-6 flex flex-col gap-3">
              {(comments ?? []).map((c: any) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs text-zinc-500 dark:text-zinc-500">
                      {c.user_id ? `User: ${c.user_id}` : "Anonymous"}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-500">
                      {c.created_at
                        ? new Date(c.created_at).toLocaleString()
                        : ""}
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-zinc-800 dark:text-zinc-200">
                    {c.body ?? ""}
                  </p>
                </div>
              ))}

              {comments?.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  No comments yet.
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}

