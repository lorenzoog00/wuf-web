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
  if (!isAdmin) return <main className="p-6 text-stone-500">Acceso restringido.</main>;

  const { data: owners } = await supabase
    .from("owners")
    .select("id,name,whatsapp_number");
  const { data: dogs } = await supabase
    .from("dogs")
    .select("owner_id,name,breed,activity_level");
  const dogByOwner = new Map((dogs ?? []).map((d) => [d.owner_id, d]));

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex items-center gap-2">
          <span className="text-2xl">🐾</span>
          <h1 className="font-display text-2xl font-bold text-stone-900">Usuarios</h1>
        </div>
        <div className="wuf-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-orange-100 bg-orange-50/60 text-left text-stone-600">
                <th className="p-3 font-semibold">Dueño</th>
                <th className="p-3 font-semibold">WhatsApp</th>
                <th className="p-3 font-semibold">Perro</th>
                <th className="p-3 font-semibold">Raza</th>
              </tr>
            </thead>
            <tbody>
              {(owners ?? []).map((o) => {
                const d = dogByOwner.get(o.id);
                return (
                  <tr key={o.id} className="border-b border-orange-50 last:border-0 hover:bg-orange-50/40">
                    <td className="p-3 text-stone-800">{o.name}</td>
                    <td className="p-3 text-stone-600">{o.whatsapp_number}</td>
                    <td className="p-3 text-stone-800">{d?.name}</td>
                    <td className="p-3 text-stone-600">{d?.breed}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
