"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { createClient } from "@/lib/supabase/client";

const LINKS = [
  { href: "/chat", label: "Chat", icon: "💬" },
  { href: "/profile", label: "Mis respuestas", icon: "📋" },
];

export function NavMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function logout() {
    await createClient().auth.signOut();
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="mx-auto flex w-full max-w-lg items-center justify-between px-1 py-3">
      <a href="/chat" className="flex items-center gap-2">
        <span className="text-2xl">🐾</span>
        <span className="font-display text-xl font-bold text-stone-900">WUF</span>
      </a>

      <div className="relative" ref={ref}>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="flex items-center gap-1.5 rounded-full border border-orange-200 bg-white px-4 py-2 text-sm font-semibold text-orange-700 shadow-sm transition hover:bg-orange-50"
        >
          Menú
          <span className={`text-xs transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
        </button>

        {open && (
          <div
            role="menu"
            className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-2xl border border-orange-100 bg-white py-1.5 shadow-[0_18px_50px_-18px_rgba(124,45,18,0.45)]"
          >
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                role="menuitem"
                className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-orange-50"
                onClick={() => setOpen(false)}
              >
                <span>{l.icon}</span>
                {l.label}
              </a>
            ))}
            <div className="my-1 h-px bg-orange-50" />
            <button
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <span>↩</span>
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
