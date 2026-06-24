"use client";

import { useState } from "react";

import { identifyBreed } from "@/lib/api";
import { getAccessToken } from "@/lib/profile";

type BreedValue = {
  breed_source: "known" | "photo_ai" | "mixed_quiz";
  breed?: string;
  breed_traits?: Record<string, unknown>;
  breed_photo_url?: string;
};

const QUIZ = [
  { key: "size", q: "¿Tamaño de adulto?", options: ["chico", "mediano", "grande"] },
  { key: "coat", q: "¿Pelaje?", options: ["corto", "medio", "largo"] },
  { key: "energy", q: "¿Energía?", options: ["baja", "media", "alta"] },
];

export function BreedPicker({ onChange }: { onChange: (v: BreedValue) => void }) {
  const [path, setPath] = useState<BreedValue["breed_source"] | null>(null);
  const [candidates, setCandidates] = useState<{ breed: string; confidence: number }[]>([]);
  const [traits, setTraits] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function choose(p: BreedValue["breed_source"]) {
    setPath(p);
    onChange({ breed_source: p });
  }

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await new Promise<string>((res) => {
      const r = new FileReader();
      r.onload = () => res(r.result as string);
      r.readAsDataURL(file);
    });
    setLoading(true);
    try {
      const token = await getAccessToken();
      const cands = await identifyBreed(token, dataUrl);
      setCandidates(cands);
      onChange({ breed_source: "photo_ai", breed_photo_url: dataUrl });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`wuf-chip ${path === "known" ? "wuf-chip-active" : ""}`}
          onClick={() => choose("known")}
        >
          Conozco la raza
        </button>
        <button
          type="button"
          className={`wuf-chip ${path === "photo_ai" ? "wuf-chip-active" : ""}`}
          onClick={() => choose("photo_ai")}
        >
          Subir foto
        </button>
        <button
          type="button"
          className={`wuf-chip ${path === "mixed_quiz" ? "wuf-chip-active" : ""}`}
          onClick={() => choose("mixed_quiz")}
        >
          Es mestizo
        </button>
      </div>

      {path === "known" && (
        <input
          className="wuf-input"
          placeholder="Raza"
          onChange={(e) => onChange({ breed_source: "known", breed: e.target.value })}
        />
      )}

      {path === "photo_ai" && (
        <div className="space-y-2">
          <input type="file" accept="image/*" onChange={onPhoto} className="text-sm text-stone-600" />
          {loading && <p className="text-sm text-stone-400">Identificando…</p>}
          <div className="flex flex-wrap gap-2">
            {candidates.map((c) => (
              <button
                key={c.breed}
                type="button"
                className="wuf-chip"
                onClick={() => onChange({ breed_source: "photo_ai", breed: c.breed })}
              >
                {c.breed} ({Math.round(c.confidence * 100)}%)
              </button>
            ))}
          </div>
        </div>
      )}

      {path === "mixed_quiz" && (
        <div className="space-y-3">
          {QUIZ.map((item) => (
            <div key={item.key} className="space-y-1.5">
              <p className="text-sm font-semibold text-stone-700">{item.q}</p>
              <div className="flex gap-2">
                {item.options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    className={`wuf-chip ${traits[item.key] === o ? "wuf-chip-active" : ""}`}
                    onClick={() => {
                      const t = { ...traits, [item.key]: o };
                      setTraits(t);
                      onChange({ breed_source: "mixed_quiz", breed_traits: t });
                    }}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
