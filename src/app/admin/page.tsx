import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: isAdmin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!isAdmin) return <main className="p-6">Acceso restringido.</main>;

  const { data: owners } = await supabase
    .from("owners")
    .select("id,name,whatsapp_number");
  const { data: dogs } = await supabase
    .from("dogs")
    .select("owner_id,name,breed,activity_level");
  const dogByOwner = new Map((dogs ?? []).map((d) => [d.owner_id, d]));

  return (
    <main className="p-6">
      <h1 className="text-xl font-bold mb-4">Usuarios</h1>
      <table className="w-full text-sm border">
        <thead>
          <tr className="text-left border-b">
            <th className="p-2">Dueño</th>
            <th className="p-2">WhatsApp</th>
            <th className="p-2">Perro</th>
            <th className="p-2">Raza</th>
          </tr>
        </thead>
        <tbody>
          {(owners ?? []).map((o) => {
            const d = dogByOwner.get(o.id);
            return (
              <tr key={o.id} className="border-b">
                <td className="p-2">{o.name}</td>
                <td className="p-2">{o.whatsapp_number}</td>
                <td className="p-2">{d?.name}</td>
                <td className="p-2">{d?.breed}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}
