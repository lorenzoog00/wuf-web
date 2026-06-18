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
      <h2 className="text-xl font-semibold">Proveedores</h2>
      {FIELDS.map(([k, label]) => (
        <input
          key={k}
          className="border p-2 w-full rounded"
          placeholder={label}
          value={f[k]}
          onChange={(e) => set(k, e.target.value)}
        />
      ))}
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button className="bg-black text-white p-2 rounded" onClick={next}>
        Continuar
      </button>
    </section>
  );
}
