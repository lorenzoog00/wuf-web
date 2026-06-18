"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { BreedPicker } from "@/components/BreedPicker";
import { perroSchema } from "@/lib/schemas";
import { upsertDog } from "@/lib/profile";

type BreedValue = {
  breed_source: "known" | "photo_ai" | "mixed_quiz";
  breed?: string;
  breed_traits?: Record<string, unknown>;
  breed_photo_url?: string;
};

export function PerroStep() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [breed, setBreed] = useState<BreedValue>({ breed_source: "known" });
  const [ageYears, setAgeYears] = useState("");
  const [weight, setWeight] = useState("");
  const [activity, setActivity] = useState("normal");
  const [err, setErr] = useState("");

  async function next() {
    const payload = {
      name,
      ...breed,
      age_years: Number(ageYears) || undefined,
      weight_kg: Number(weight),
      activity_level: activity,
    };
    const parsed = perroSchema.safeParse(payload);
    if (!parsed.success) {
      setErr("Completa nombre, raza, edad, peso y actividad");
      return;
    }
    await upsertDog(payload);
    router.push("/onboarding?step=salud");
  }

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">Tu perro</h2>
      <input
        className="border p-2 w-full rounded"
        placeholder="Nombre del perro"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <BreedPicker onChange={setBreed} />
      <input
        className="border p-2 w-full rounded"
        placeholder="Edad (años)"
        value={ageYears}
        onChange={(e) => setAgeYears(e.target.value)}
      />
      <input
        className="border p-2 w-full rounded"
        placeholder="Peso aproximado (kg)"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
      />
      <select
        className="border p-2 w-full rounded"
        value={activity}
        onChange={(e) => setActivity(e.target.value)}
      >
        <option value="sedentario">Sedentario</option>
        <option value="normal">Normal</option>
        <option value="muy_activo">Muy activo</option>
      </select>
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button className="bg-black text-white p-2 rounded" onClick={next}>
        Continuar
      </button>
    </section>
  );
}
