"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserAndRole } from "@/lib/roles";

function required(value: FormDataEntryValue | null, name: string) {
  const v = typeof value === "string" ? value.trim() : "";
  if (!v) throw new Error(`Missing ${name}`);
  return v;
}

export async function addCommentAction(postId: string, formData: FormData) {
  const { user } = await getCurrentUserAndRole();
  if (!user) redirect("/login");

  const body = required(formData.get("body"), "comment");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("comments").insert({
    post_id: postId,
    body,
    user_id: user.id,
  });
  if (error) throw error;

  revalidatePath(`/posts/${postId}`);
}

