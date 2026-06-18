import { createClient } from "@/lib/supabase/client";

export async function upsertOwner(fields: Record<string, unknown>) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No user");
  const { error } = await supabase.from("owners").upsert({ id: user.id, ...fields });
  if (error) throw error;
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
  const row = {
    owner_id: user.id,
    ...fields,
    ...(existing.data ? { id: existing.data.id } : {}),
  };
  const { data, error } = await supabase.from("dogs").upsert(row).select("id").single();
  if (error) throw error;
  return data.id as string;
}

export async function replaceVaccines(
  dogId: string,
  vaccines: { vaccine_name: string; last_applied_date?: string }[],
) {
  const supabase = createClient();
  await supabase.from("vaccines").delete().eq("dog_id", dogId);
  if (vaccines.length) {
    await supabase
      .from("vaccines")
      .insert(vaccines.map((v) => ({ dog_id: dogId, ...v })));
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
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? "";
}
