import { createClient } from "@/lib/supabase/client";

function throwSupabaseError(error: { message?: string; code?: string } | null) {
  if (!error) return;
  throw new Error(error.message || error.code || "Error de Supabase");
}

export async function upsertOwner(fields: Record<string, unknown>) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No user");
  const { error } = await supabase.from("owners").upsert({ id: user.id, ...fields });
  throwSupabaseError(error);
  return user.id;
}

export async function upsertDog(fields: Record<string, unknown>) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No user");
  const existing = await supabase
    .from("dogs")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();
  throwSupabaseError(existing.error);
  const row = {
    owner_id: user.id,
    ...fields,
    ...(existing.data ? { id: existing.data.id } : {}),
  };
  const { data, error } = await supabase.from("dogs").upsert(row).select("id").single();
  throwSupabaseError(error);
  return data.id as string;
}

export async function updateDog(dogId: string, fields: Record<string, unknown>) {
  const supabase = createClient();
  const { error } = await supabase.from("dogs").update(fields).eq("id", dogId);
  throwSupabaseError(error);
}

export async function replaceVaccines(
  dogId: string,
  vaccines: { vaccine_name: string; last_applied_date?: string }[],
) {
  const supabase = createClient();
  const deleted = await supabase.from("vaccines").delete().eq("dog_id", dogId);
  throwSupabaseError(deleted.error);
  if (vaccines.length) {
    const inserted = await supabase
      .from("vaccines")
      .insert(vaccines.map((v) => ({ dog_id: dogId, ...v })));
    throwSupabaseError(inserted.error);
  }
}

export async function getDog() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("dogs")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();
  return data;
}

export async function getAccessToken(): Promise<string> {
  const supabase = createClient();
  // Validate/refresh the session first so we never send an expired access token
  // (Supabase access tokens expire ~1h; this triggers a refresh when needed).
  await supabase.auth.getUser();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? "";
}
