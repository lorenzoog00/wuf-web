const BASE = process.env.NEXT_PUBLIC_API_URL!;

async function call(path: string, token: string, init: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
  return res.json();
}

export async function postChat(
  token: string,
  dogId: string,
  message: string,
): Promise<string> {
  const data = await call("/chat", token, {
    method: "POST",
    body: JSON.stringify({ dog_id: dogId, message }),
  });
  return data.reply;
}

export async function getGreeting(token: string, dogId: string): Promise<string> {
  const data = await call(`/greeting?dog_id=${dogId}`, token, { method: "GET" });
  return data.reply;
}

export async function getHistory(
  token: string,
  dogId: string,
): Promise<{ role: "user" | "assistant"; content: string }[]> {
  const data = await call(`/history?dog_id=${dogId}`, token, { method: "GET" });
  return data.messages ?? [];
}

export async function identifyBreed(token: string, imageDataUrl: string) {
  const data = await call("/breed/identify", token, {
    method: "POST",
    body: JSON.stringify({ image_data_url: imageDataUrl }),
  });
  return data.candidates as { breed: string; confidence: number }[];
}
