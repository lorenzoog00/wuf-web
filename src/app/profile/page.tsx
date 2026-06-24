"use client";

import { useEffect, useState } from "react";

import { NavMenu } from "@/components/NavMenu";
import { VACCINE_OPTIONS } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/client";
import { getDog, upsertDog } from "@/lib/profile";

type Row = Record<string, string | number | null> & { id?: string };
type Vaccine = { id?: string; vaccine_name: string; last_applied_date: string | null };

const ACTIVITY: Record<string, string> = {
  sedentario: "Sedentario",
  normal: "Normal",
  muy_activo: "Muy activo",
};
const STORE: Record<string, string> = {
  amazon: "Amazon",
  costco: "Costco",
  petco: "Petco",
  otra: "Otra",
};

function Field({ label, value }: { label: string; value: unknown }) {
  const v = value === null || value === undefined || value === "" ? "—" : String(value);
  return (
    <div className="flex items-start justify-between gap-4 border-b border-orange-50 py-2 last:border-0">
      <span className="text-sm text-stone-500">{label}</span>
      <span className="text-right text-sm font-semibold text-stone-800">{v}</span>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="wuf-card p-5 sm:p-6">
      <h2 className="mb-2 font-display text-lg font-bold text-stone-900">{title}</h2>
      {children}
    </section>
  );
}

export default function ProfilePage() {
  const [dog, setDog] = useState<Row | null>(null);
  const [dogId, setDogId] = useState<string | null>(null);
  const [owner, setOwner] = useState<Row | null>(null);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  // Add-vaccine form state
  const [newName, setNewName] = useState<string>(VACCINE_OPTIONS[0]);
  const [customName, setCustomName] = useState("");
  const [newDate, setNewDate] = useState("");
  const [addingVaccine, setAddingVaccine] = useState(false);

  async function loadVaccines(id: string) {
    const { data } = await createClient()
      .from("vaccines")
      .select("id,vaccine_name,last_applied_date")
      .eq("dog_id", id)
      .order("vaccine_name");
    setVaccines(data ?? []);
  }

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const d = await getDog();
      setDog(d);
      setDogId(d?.id ?? null);
      if (user) {
        const { data: o } = await supabase.from("owners").select("*").eq("id", user.id).maybeSingle();
        setOwner(o);
      }
      if (d?.id) await loadVaccines(d.id);
      setLoading(false);
    })();
  }, []);

  async function addVaccine() {
    if (!dogId) return;
    const name = (newName === "__otra__" ? customName : newName).trim();
    if (!name) return;
    setAddingVaccine(true);
    try {
      await createClient()
        .from("vaccines")
        .insert({ dog_id: dogId, vaccine_name: name, last_applied_date: newDate || null });
      setCustomName("");
      setNewDate("");
      setNewName(VACCINE_OPTIONS[0]);
      await loadVaccines(dogId);
    } finally {
      setAddingVaccine(false);
    }
  }

  async function removeVaccine(id?: string) {
    if (!id || !dogId) return;
    await createClient().from("vaccines").delete().eq("id", id);
    await loadVaccines(dogId);
  }

  async function save() {
    if (!dog) return;
    await upsertDog({
      name: dog.name,
      weight_kg: Number(dog.weight_kg),
      conditions: dog.conditions,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <main className="min-h-screen px-4 pb-10">
      <NavMenu />
      <div className="mx-auto w-full max-w-lg space-y-4">
        <h1 className="font-display text-2xl font-bold text-stone-900">Mis respuestas</h1>

        {loading ? (
          <p className="text-stone-500">Cargando…</p>
        ) : (
          <>
            <Card title="🐶 Tu perro">
              <Field label="Nombre" value={dog?.name} />
              <Field label="Raza" value={dog?.breed} />
              <Field label="Edad (años)" value={dog?.age_years} />
              <Field label="Peso (kg)" value={dog?.weight_kg} />
              <Field label="Actividad" value={dog?.activity_level ? ACTIVITY[String(dog.activity_level)] : null} />
              <Field label="Condiciones / alergias" value={dog?.conditions} />
            </Card>

            <Card title="💉 Vacunas">
              {vaccines.length === 0 ? (
                <p className="py-1 text-sm text-stone-400">Aún no agregas vacunas.</p>
              ) : (
                <ul className="divide-y divide-orange-50">
                  {vaccines.map((v) => (
                    <li key={v.id ?? v.vaccine_name} className="flex items-center justify-between gap-3 py-2">
                      <span className="text-sm font-semibold text-stone-800">{v.vaccine_name}</span>
                      <div className="flex items-center gap-2">
                        {!v.last_applied_date ? (
                          <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                            Por aplicar
                          </span>
                        ) : v.last_applied_date > new Date().toISOString().slice(0, 10) ? (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                            Programada · {v.last_applied_date}
                          </span>
                        ) : (
                          <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
                            Aplicada · {v.last_applied_date}
                          </span>
                        )}
                        <button
                          onClick={() => removeVaccine(v.id)}
                          aria-label={`Eliminar ${v.vaccine_name}`}
                          className="grid h-6 w-6 place-items-center rounded-full text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          ✕
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Add a vaccine */}
              <div className="mt-4 space-y-2 rounded-2xl border border-dashed border-orange-200 bg-orange-50/40 p-3">
                <p className="text-xs font-semibold text-stone-500">Agregar vacuna</p>
                <select
                  className="wuf-input"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                >
                  {VACCINE_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                  <option value="__otra__">Otra…</option>
                </select>
                {newName === "__otra__" && (
                  <input
                    className="wuf-input"
                    placeholder="Nombre de la vacuna"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                  />
                )}
                <div>
                  <label className="wuf-label">Fecha de aplicación (opcional)</label>
                  <input
                    type="date"
                    className="wuf-input mt-1"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                  <p className="mt-1 text-xs text-stone-400">Déjala vacía si todavía se la tienes que poner.</p>
                </div>
                <button className="wuf-btn w-full" onClick={addVaccine} disabled={addingVaccine}>
                  {addingVaccine ? "Agregando…" : "Agregar vacuna"}
                </button>
              </div>
            </Card>

            <Card title="🍖 Alimentación">
              <Field label="Marca" value={dog?.food_brand} />
              <Field label="Tamaño de bolsa" value={dog?.bag_size} />
              <Field label="Frecuencia de compra" value={dog?.purchase_frequency} />
              <Field label="Tienda preferida" value={dog?.preferred_store ? STORE[String(dog.preferred_store)] : null} />
            </Card>

            <Card title="🩺 Proveedores y contacto">
              <Field label="Tu WhatsApp" value={owner?.whatsapp_number} />
              <Field label="Veterinario" value={owner?.vet_name} />
              <Field label="WhatsApp veterinario" value={owner?.vet_whatsapp} />
              <Field label="Estética / groomer" value={owner?.groomer_name} />
              <Field label="WhatsApp groomer" value={owner?.groomer_whatsapp} />
            </Card>

            <Card title="✏️ Editar datos básicos">
              <div className="space-y-3 pt-1">
                <div>
                  <label className="wuf-label">Nombre</label>
                  <input
                    className="wuf-input mt-1"
                    value={(dog?.name as string) ?? ""}
                    onChange={(e) => setDog({ ...(dog ?? {}), name: e.target.value })}
                    placeholder="Nombre"
                  />
                </div>
                <div>
                  <label className="wuf-label">Peso (kg)</label>
                  <input
                    className="wuf-input mt-1"
                    value={(dog?.weight_kg as number) ?? ""}
                    onChange={(e) => setDog({ ...(dog ?? {}), weight_kg: e.target.value })}
                    placeholder="Peso (kg)"
                  />
                </div>
                <div>
                  <label className="wuf-label">Condiciones / alergias</label>
                  <textarea
                    className="wuf-input mt-1 min-h-24 resize-y"
                    value={(dog?.conditions as string) ?? ""}
                    onChange={(e) => setDog({ ...(dog ?? {}), conditions: e.target.value })}
                    placeholder="Padecimientos / alergias"
                  />
                </div>
                <button className="wuf-btn w-full" onClick={save}>
                  Guardar cambios
                </button>
                {saved && <p className="text-sm font-semibold text-green-600">Guardado ✓</p>}
              </div>
            </Card>
          </>
        )}
      </div>
    </main>
  );
}
