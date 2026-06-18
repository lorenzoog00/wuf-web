"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { alimentacionSchema } from "@/lib/schemas";
import { upsertDog } from "@/lib/profile";

export function AlimentacionStep() {
  const router = useRouter();
  const [f, setF] = useState<Record<string, string>>({
    food_brand: "",
    bag_size: "",
    purchase_frequency: "",
    preferred_store: "amazon",
  });
  const [err, setErr] = useState("");

  function set(k: string, v: string) {
    setF((s) => ({ ...s, [k]: v }));
  }

  async function finish() {
    const parsed = alimentacionSchema.safeParse(f);
    if (!parsed.success) {
      setErr("Completa los datos de alimentación");
      return;
    }
    await upsertDog(f);
    router.push("/chat");
  }

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">Alimentación</h2>
      <input
        className="border p-2 w-full rounded"
        placeholder="Marca de croquetas"
        value={f.food_brand}
        onChange={(e) => set("food_brand", e.target.value)}
      />
      <input
        className="border p-2 w-full rounded"
        placeholder="Tamaño de bolsa"
        value={f.bag_size}
        onChange={(e) => set("bag_size", e.target.value)}
      />
      <input
        className="border p-2 w-full rounded"
        placeholder="Cada cuánto compras"
        value={f.purchase_frequency}
        onChange={(e) => set("purchase_frequency", e.target.value)}
      />
      <select
        className="border p-2 w-full rounded"
        value={f.preferred_store}
        onChange={(e) => set("preferred_store", e.target.value)}
      >
        <option value="amazon">Amazon</option>
        <option value="costco">Costco</option>
        <option value="petco">Petco</option>
        <option value="otra">Otra</option>
      </select>
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button className="bg-black text-white p-2 rounded" onClick={finish}>
        Terminar
      </button>
    </section>
  );
}
