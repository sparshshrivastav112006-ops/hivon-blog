import { createSupabaseServerClient } from "@/lib/supabase/server";

export type UserRole = "viewer" | "author" | "admin";

export async function getCurrentUserAndRole() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;

  if (!user) return { user: null, role: null as UserRole | null };

  const { data, error } = await supabase
    .from("users")
    .select("id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;

  // If the profile row doesn't exist yet, default to viewer.
  if (!data) {
    const { error: insertError } = await supabase
      .from("users")
      .insert({ id: user.id, role: "viewer" satisfies UserRole });
    if (insertError) throw insertError;

    return { user, role: "viewer" as const };
  }

  const role = (data.role ?? "viewer") as UserRole;
  return { user, role };
}

