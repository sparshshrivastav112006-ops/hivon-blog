"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCurrentUserAndRole } from "@/lib/roles";
import { generatePostSummary } from "@/lib/gemini";

function required(value: FormDataEntryValue | null, name: string) {
  const v = typeof value === "string" ? value.trim() : "";
  if (!v) throw new Error(`Missing ${name}`);
  return v;
}

export async function createPostAction(formData: FormData) {
  const { user, role } = await getCurrentUserAndRole();
  if (!user) redirect("/login");
  if (role !== "author" && role !== "admin") throw new Error("Not allowed");

  const title = required(formData.get("title"), "title");
  const body = required(formData.get("body"), "body");
  const imageUrl = (formData.get("image_url") as string | null)?.trim() || null;

  const supabase = await createSupabaseServerClient();
  const { data: created, error: insertError } = await supabase
    .from("posts")
    .insert({
      title,
      body,
      image_url: imageUrl,
      author_id: user.id,
    })
    .select("*")
    .single();

  if (insertError) throw insertError;

  // Generate & store summary using service role (so it still works with strict RLS).
  try {
    const summary = await generatePostSummary({ title, body });
    const admin = createSupabaseAdminClient();
    await admin.from("posts").update({ summary }).eq("id", created.id);
  } catch {
    // Intentionally ignore summary failures; the post must still be created.
  }

  redirect(`/posts/${created.id}`);
}

export async function updatePostAction(postId: string, formData: FormData) {
  const { user, role } = await getCurrentUserAndRole();
  if (!user) redirect("/login");

  const supabase = await createSupabaseServerClient();
  const { data: post, error: postError } = await supabase
    .from("posts")
    .select("*")
    .eq("id", postId)
    .single();
  if (postError) throw postError;

  const isOwner = post?.author_id && post.author_id === user.id;
  const canEdit = role === "admin" || (role === "author" && isOwner);
  if (!canEdit) throw new Error("Not allowed");

  const title = required(formData.get("title"), "title");
  const body = required(formData.get("body"), "body");
  const imageUrl = (formData.get("image_url") as string | null)?.trim() || null;

  const { error: updateError } = await supabase
    .from("posts")
    .update({ title, body, image_url: imageUrl })
    .eq("id", postId);
  if (updateError) throw updateError;

  redirect(`/posts/${postId}`);
}

