"use client";

import { useEffect, useState } from "react";

import { getGreeting, getHistory, postChat } from "@/lib/api";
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
        // Resume the persisted conversation (WhatsApp-style). Only greet on a
        // brand-new thread with no prior messages.
        const history = await getHistory(token, dog.id);
        if (history.length) {
          setMessages(history);
          return;
        }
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
    <div className="flex flex-col h-[85vh] max-w-lg mx-auto bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
      <header className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white">
        <span className="grid place-items-center h-9 w-9 rounded-full bg-white/20 text-lg">🐾</span>
        <div className="leading-tight">
          <p className="font-semibold">WUF Asistente</p>
          <p className="text-xs text-white/80">Siempre listo para ayudar con tu perro</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto space-y-3 p-4 bg-orange-50/40">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <span
              className={`inline-block max-w-[80%] px-3.5 py-2.5 rounded-2xl whitespace-pre-wrap text-[15px] leading-relaxed shadow-sm ${
                m.role === "user"
                  ? "bg-orange-600 text-white rounded-br-md"
                  : "bg-white text-gray-800 border border-orange-100 rounded-bl-md"
              }`}
            >
              {m.role === "assistant" ? linkify(m.content) : m.content}
            </span>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <span className="inline-block px-3.5 py-2.5 rounded-2xl rounded-bl-md bg-white border border-orange-100 text-gray-400 text-sm">
              Escribiendo…
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-2 p-3 bg-white border-t border-orange-100">
        <input
          className="flex-1 px-4 py-2.5 rounded-full border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Escribe un mensaje…"
        />
        <button
          className="px-5 rounded-full bg-orange-600 text-white font-medium hover:bg-orange-700 disabled:opacity-50 transition-colors"
          onClick={send}
          disabled={busy}
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
