"use client";

import { useEffect, useState } from "react";

import { getDog, upsertDog } from "@/lib/profile";

type Dog = Record<string, string | number | null> & { id?: string };

export default function ProfilePage() {
  const [dog, setDog] = useState<Dog | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getDog().then(setDog);
  }, []);

  if (!dog) return <main className="p-6">Cargando…</main>;

  async function save() {
    if (!dog) return;
    await upsertDog({
      name: dog.name,
      weight_kg: Number(dog.weight_kg),
      activity_level: dog.activity_level,
      conditions: dog.conditions,
      food_brand: dog.food_brand,
      preferred_store: dog.preferred_store,
    });
    setSaved(true);
  }

  return (
    <main className="max-w-lg mx-auto p-6 space-y-3">
      <h1 className="text-xl font-bold">Editar perfil</h1>
      <input
        className="border p-2 w-full rounded"
        value={(dog.name as string) ?? ""}
        onChange={(e) => setDog({ ...dog, name: e.target.value })}
        placeholder="Nombre"
      />
      <input
        className="border p-2 w-full rounded"
        value={(dog.weight_kg as number) ?? ""}
        onChange={(e) => setDog({ ...dog, weight_kg: e.target.value })}
        placeholder="Peso (kg)"
      />
      <textarea
        className="border p-2 w-full rounded"
        value={(dog.conditions as string) ?? ""}
        onChange={(e) => setDog({ ...dog, conditions: e.target.value })}
        placeholder="Padecimientos / alergias"
      />
      <button className="bg-black text-white p-2 rounded" onClick={save}>
        Guardar
      </button>
      {saved && <p className="text-green-600 text-sm">Guardado</p>}
    </main>
  );
}
