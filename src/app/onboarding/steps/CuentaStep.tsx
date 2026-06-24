"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { cuentaSchema } from "@/lib/schemas";
import { upsertOwner } from "@/lib/profile";

export function CuentaStep() {
  const router = useRouter();
  const [whatsapp, setWhatsapp] = useState("");
  const [err, setErr] = useState("");

  async function next() {
    const parsed = cuentaSchema
      .pick({ whatsapp_number: true })
      .safeParse({ whatsapp_number: whatsapp });
    if (!parsed.success) {
      setErr("WhatsApp inválido (mínimo 8 dígitos)");
      return;
    }
    await upsertOwner({ whatsapp_number: whatsapp });
    router.push("/onboarding?step=perro");
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold text-stone-900">Tu cuenta</h2>
      <p className="text-sm text-stone-500">Lo usamos para coordinar con tu veterinario y estética.</p>
      <label className="wuf-label">Tu número de WhatsApp</label>
      <input
        className="wuf-input"
        value={whatsapp}
        onChange={(e) => setWhatsapp(e.target.value)}
        placeholder="+52 1 55 ..."
      />
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button className="wuf-btn w-full" onClick={next}>
        Continuar
      </button>
    </section>
  );
}
