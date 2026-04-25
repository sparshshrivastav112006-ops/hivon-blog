import { redirect } from "next/navigation";
import Container from "@/app/components/Container";
import { getCurrentUserAndRole } from "@/lib/roles";
import { createPostAction } from "@/app/actions/posts";

export default async function CreatePostPage() {
  const { user, role } = await getCurrentUserAndRole();
  if (!user) redirect("/login");
  if (role !== "author" && role !== "admin") redirect("/");

  return (
    <main className="py-10">
      <Container>
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-black">
          <h1 className="text-xl font-semibold tracking-tight">Create post</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            After saving, a ~200 word summary will be generated automatically.
          </p>

          <form action={createPostAction} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Title
              </span>
              <input
                name="title"
                required
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-300 dark:border-zinc-800 dark:bg-black dark:focus:border-zinc-700"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Image URL
              </span>
              <input
                name="image_url"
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
                rows={10}
                className="resize-y rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-zinc-300 dark:border-zinc-800 dark:bg-black dark:focus:border-zinc-700"
              />
            </label>

            <button
              type="submit"
              className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-black dark:hover:bg-white"
            >
              Create
            </button>
          </form>
        </div>
      </Container>
    </main>
  );
}

