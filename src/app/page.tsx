import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: dog } = await supabase
    .from("dogs")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  redirect(dog ? "/chat" : "/onboarding?step=cuenta");
}
