"use client";

import { useEffect, useState } from "react";

import { getGreeting, postChat } from "@/lib/api";
import { getAccessToken, getDog } from "@/lib/profile";

type Msg = { role: "user" | "assistant"; content: string };

function linkify(text: string) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((p, i) =>
    /^https?:\/\//.test(p) ? (
      <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="text-orange-700 underline">
        {p}
      </a>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

export function ChatWindow() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [dogId, setDogId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const dog = await getDog();
      if (!dog) return;
      setDogId(dog.id);
      const token = await getAccessToken();
      try {
        const greeting = await getGreeting(token, dog.id);
        setMessages([{ role: "assistant", content: greeting }]);
      } catch {
        setMessages([{ role: "assistant", content: "¡Hola! ¿En qué puedo ayudarte con tu perro?" }]);
      }
    })();
  }, []);

  async function send() {
    if (!input.trim() || !dogId || busy) return;
    const text = input;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setBusy(true);
    try {
      const token = await getAccessToken();
      const reply = await postChat(token, dogId, text);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Error al contactar al asistente." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col h-[80vh] max-w-lg mx-auto">
      <div className="flex-1 overflow-y-auto space-y-2 p-2">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span
              className={`inline-block p-2 rounded whitespace-pre-wrap ${
                m.role === "user" ? "bg-black text-white" : "bg-gray-100"
              }`}
            >
              {m.role === "assistant" ? linkify(m.content) : m.content}
            </span>
          </div>
        ))}
        {busy && <p className="text-sm text-gray-400">Escribiendo…</p>}
      </div>
      <div className="flex gap-2 p-2">
        <input
          className="border p-2 flex-1 rounded"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Escribe un mensaje"
        />
        <button className="bg-black text-white px-4 rounded" onClick={send} disabled={busy}>
          Enviar
        </button>
      </div>
    </div>
  );
}
