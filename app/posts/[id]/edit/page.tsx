import { redirect } from "next/navigation";
import Container from "@/app/components/Container";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserAndRole } from "@/lib/roles";
import { updatePostAction } from "@/app/actions/posts";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user, role } = await getCurrentUserAndRole();
  if (!user) redirect("/login");

  const supabase = await createSupabaseServerClient();
  const { data: post, error } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;

  const isOwner = post?.author_id && post.author_id === user.id;
  const canEdit = role === "admin" || (role === "author" && isOwner);
  if (!canEdit) redirect(`/posts/${id}`);

  return (
    <main className="py-10">
      <Container>
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-black">
          <h1 className="text-xl font-semibold tracking-tight">Edit post</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Updates do not regenerate the summary (by default).
          </p>

          <form
            action={updatePostAction.bind(null, id)}
            className="mt-6 flex flex-col gap-4"
          >
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Title
              </span>
              <input
                name="title"
                required
                defaultValue={post.title ?? ""}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-300 dark:border-zinc-800 dark:bg-black dark:focus:border-zinc-700"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Image URL
              </span>
              <input
                name="image_url"
                defaultValue={post.image_url ?? ""}
                placeholder="https://..."
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-300 dark:border-zinc-800 dark:bg-black dark:focus:border-zinc-700"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Body
              </span>
              <textarea
                name="body"
                required
                defaultValue={post.body ?? ""}
                rows={10}
                className="resize-y rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-zinc-300 dark:border-zinc-800 dark:bg-black dark:focus:border-zinc-700"
              />
            </label>

            <div className="flex items-center justify-end gap-2">
              <a
                href={`/posts/${id}`}
                className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
              >
                Cancel
              </a>
              <button
                type="submit"
                className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-black dark:hover:bg-white"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </Container>
    </main>
  );
}

