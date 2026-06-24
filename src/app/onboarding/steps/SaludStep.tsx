"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { VACCINE_OPTIONS, saludSchema } from "@/lib/schemas";
import { getDog, replaceVaccines, updateDog } from "@/lib/profile";

export function SaludStep() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [lastDate, setLastDate] = useState("");
  const [conditions, setConditions] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function toggle(v: string) {
    setSelected((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  }

  async function next() {
    setError("");
    const vaccines = selected.map((vaccine_name) => ({
      vaccine_name,
      last_applied_date: lastDate || undefined,
    }));
    const parsed = saludSchema.safeParse({ vaccines, conditions });
    if (!parsed.success) {
      setError("Revisa la informacion de salud antes de continuar.");
      return;
    }
    setSaving(true);
    try {
      const dog = await getDog();
      if (!dog?.id) {
        router.push("/onboarding?step=perro");
        return;
      }
      await replaceVaccines(dog.id, vaccines);
      await updateDog(dog.id, { conditions });
      router.push("/onboarding?step=proveedores");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la salud.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-600">
          Historial clinico
        </p>
        <h2 className="text-3xl font-bold text-stone-900">Salud de tu perro</h2>
        <p className="text-sm leading-6 text-zinc-600">
          Selecciona las vacunas registradas y agrega alergias o padecimientos
          importantes para personalizar las recomendaciones.
        </p>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-zinc-950">Cartilla de vacunacion</h3>
            <p className="mt-1 text-sm text-zinc-500">
              Marca solo las que ya esten aplicadas.
            </p>
          </div>
          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-800">
            {selected.length} seleccionadas
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {VACCINE_OPTIONS.map((v) => {
            const active = selected.includes(v);
            return (
              <button
                key={v}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(v)}
                className={`flex min-h-12 items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${
                  active
                    ? "border-orange-600 bg-orange-600 text-white"
                    : "border-stone-200 bg-stone-50 text-stone-800 hover:border-orange-400 hover:bg-orange-50"
                }`}
              >
                <span className="font-medium">{v}</span>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded border text-xs ${
                    active ? "border-white bg-white text-orange-600" : "border-stone-300 bg-white"
                  }`}
                >
                  {active ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>

        <label className="mt-5 block text-sm font-medium text-zinc-900">
          Fecha aproximada de la ultima vacuna
        </label>
        <input
          type="date"
          className="wuf-input mt-2"
          value={lastDate}
          onChange={(e) => setLastDate(e.target.value)}
        />
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
        <label className="block text-sm font-semibold text-zinc-950">
          Alergias, padecimientos o notas medicas
        </label>
        <p className="mt-1 text-sm text-zinc-500">
          Ejemplos: alergia al pollo, piel sensible, epilepsia, gastritis.
        </p>
        <textarea
          className="wuf-input mt-3 min-h-28 resize-y"
          placeholder="Sin padecimientos registrados"
          value={conditions}
          onChange={(e) => setConditions(e.target.value)}
        />
      </div>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          className="wuf-btn-ghost"
          onClick={() => router.push("/onboarding?step=perro")}
        >
          Atras
        </button>
        <button className="wuf-btn flex-1" onClick={next} disabled={saving}>
          {saving ? "Guardando..." : "Continuar"}
        </button>
      </div>
    </section>
  );
}
