import { describe, expect, it, vi } from "vitest";

import { postChat } from "@/lib/api";

describe("api", () => {
  it("posts message with bearer token and returns reply", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ reply: "Hola" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const reply = await postChat("tok", "d1", "Hola");

    expect(reply).toBe("Hola");
    const [, opts] = fetchMock.mock.calls[0];
    expect(opts.headers.Authorization).toBe("Bearer tok");
  });
});
