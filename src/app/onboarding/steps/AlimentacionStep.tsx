"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { alimentacionSchema } from "@/lib/schemas";
import { getDog, updateDog } from "@/lib/profile";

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
    setErr("");
    const parsed = alimentacionSchema.safeParse(f);
    if (!parsed.success) {
      setErr("Completa los datos de alimentación");
      return;
    }
    try {
      const dog = await getDog();
      if (!dog?.id) {
        router.push("/onboarding?step=perro");
        return;
      }
      await updateDog(dog.id, f);
      router.push("/chat");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "No se pudo guardar la alimentación");
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold text-stone-900">Alimentación</h2>
      <input
        className="wuf-input"
        placeholder="Marca de croquetas"
        value={f.food_brand}
        onChange={(e) => set("food_brand", e.target.value)}
      />
      <input
        className="wuf-input"
        placeholder="Tamaño de bolsa"
        value={f.bag_size}
        onChange={(e) => set("bag_size", e.target.value)}
      />
      <input
        className="wuf-input"
        placeholder="Cada cuánto compras"
        value={f.purchase_frequency}
        onChange={(e) => set("purchase_frequency", e.target.value)}
      />
      <select
        className="wuf-input"
        value={f.preferred_store}
        onChange={(e) => set("preferred_store", e.target.value)}
      >
        <option value="amazon">Amazon</option>
        <option value="costco">Costco</option>
        <option value="petco">Petco</option>
        <option value="otra">Otra</option>
      </select>
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button className="wuf-btn w-full" onClick={finish}>
        Terminar
      </button>
    </section>
  );
}
