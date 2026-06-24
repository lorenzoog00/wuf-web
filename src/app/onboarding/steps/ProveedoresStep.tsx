"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { proveedoresSchema } from "@/lib/schemas";
import { upsertOwner } from "@/lib/profile";

const FIELDS: [string, string][] = [
  ["vet_name", "Nombre del veterinario"],
  ["vet_whatsapp", "WhatsApp del veterinario"],
  ["groomer_name", "Nombre del groomer (opcional)"],
  ["groomer_whatsapp", "WhatsApp del groomer (opcional)"],
];

export function ProveedoresStep() {
  const router = useRouter();
  const [f, setF] = useState<Record<string, string>>({
    vet_name: "",
    vet_whatsapp: "",
    groomer_name: "",
    groomer_whatsapp: "",
  });
  const [err, setErr] = useState("");

  function set(k: string, v: string) {
    setF((s) => ({ ...s, [k]: v }));
  }

  async function next() {
    const parsed = proveedoresSchema.safeParse(f);
    if (!parsed.success) {
      setErr("Revisa los datos del veterinario (nombre y WhatsApp)");
      return;
    }
    await upsertOwner(f);
    router.push("/onboarding?step=alimentacion");
  }

  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold text-stone-900">Proveedores</h2>
      <p className="text-sm text-stone-500">Tu veterinario y estética de confianza.</p>
      {FIELDS.map(([k, label]) => (
        <input
          key={k}
          className="wuf-input"
          placeholder={label}
          value={f[k]}
          onChange={(e) => set(k, e.target.value)}
        />
      ))}
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button className="wuf-btn w-full" onClick={next}>
        Continuar
      </button>
    </section>
  );
}
