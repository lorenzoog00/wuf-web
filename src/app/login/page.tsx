"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    else router.push("/");
  }

  async function google() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="wuf-card w-full max-w-sm space-y-6 p-8">
        <div className="space-y-1 text-center">
          <div className="text-4xl">🐾</div>
          <h1 className="font-display text-3xl font-bold text-stone-900">WUF</h1>
          <p className="text-sm text-stone-500">Tu asistente para el cuidado de tu perro</p>
        </div>
        <div className="space-y-3">
          <input
            className="wuf-input"
            placeholder="Correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="wuf-input"
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="wuf-btn w-full" onClick={signIn}>
            Entrar
          </button>
          <button className="wuf-btn-ghost w-full" onClick={google}>
            Entrar con Google
          </button>
        </div>
        <a className="block text-center text-sm font-semibold text-orange-700 hover:underline" href="/register">
          Crear cuenta
        </a>
      </div>
    </main>
  );
}
