"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { VACCINE_OPTIONS, saludSchema } from "@/lib/schemas";
import { getDog, replaceVaccines, upsertDog } from "@/lib/profile";

export function SaludStep() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [lastDate, setLastDate] = useState("");
  const [conditions, setConditions] = useState("");

  function toggle(v: string) {
    setSelected((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  }

  async function next() {
    const vaccines = selected.map((vaccine_name) => ({
      vaccine_name,
      last_applied_date: lastDate || undefined,
    }));
    const parsed = saludSchema.safeParse({ vaccines, conditions });
    if (!parsed.success) return;
    const dog = await getDog();
    if (!dog?.id) {
      // Perro step should have run first; bounce back if not.
      router.push("/onboarding?step=perro");
      return;
    }
    await replaceVaccines(dog.id, vaccines);
    await upsertDog({ conditions });
    router.push("/onboarding?step=proveedores");
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Salud</h2>
      <p className="text-sm">Vacunas que ya tiene:</p>
      <div className="flex flex-wrap gap-2">
        {VACCINE_OPTIONS.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => toggle(v)}
            className={`border px-3 py-1 rounded ${
              selected.includes(v) ? "bg-black text-white" : ""
            }`}
          >
            {v}
          </button>
        ))}
      </div>
      <label className="block text-sm">Fecha aproximada de la última vacuna</label>
      <input
        type="date"
        className="border p-2 rounded"
        value={lastDate}
        onChange={(e) => setLastDate(e.target.value)}
      />
      <label className="block text-sm">Padecimientos o alergias (opcional)</label>
      <textarea
        className="border p-2 w-full rounded"
        value={conditions}
        onChange={(e) => setConditions(e.target.value)}
      />
      <button className="bg-black text-white p-2 rounded" onClick={next}>
        Continuar
      </button>
    </section>
  );
}
