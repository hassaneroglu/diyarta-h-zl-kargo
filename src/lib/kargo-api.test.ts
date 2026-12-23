import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPublic, lookupPublic, publicPortalPath } from "./kargo-api";

afterEach(() => vi.unstubAllGlobals());

describe("Sectorlink-only cargo tracking", () => {
  it("sends the encoded number only to Sectorlink without an API key", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ kargo: { irsno: "T3400163001/130" } })));
    vi.stubGlobal("fetch", fetcher);
    expect(await lookupPublic(" T3400163001/130 ")).toMatchObject({ ok: true });
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(
      "https://api.diyartaskargo.com.tr/public/kargo-takip?irsno=T3400163001%2F130",
      { headers: { accept: "application/json" }, signal: expect.any(AbortSignal) },
    );
  });
  it("does not retry or fall back to another host on service failure", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetcher);
    expect(await lookupPublic("ABC123")).toMatchObject({ ok: false, status: 502 });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("returns a recoverable error on a connection timeout", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("Timeout", "TimeoutError")));
    expect(await lookupPublic("ABC123")).toMatchObject({ ok: false, status: 502 });
  });
  it("does not send invalid tracking numbers", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect(await lookupPublic("<>")).toMatchObject({ ok: false, status: 400 });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe("Sectorlink corporate portal", () => {
  it("sends corporate login only to Sectorlink", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", fetcher);
    const path = publicPortalPath({ action: "giris" });
    expect(path).toBe("/kurumsal/giris");
    await fetchPublic(path!, { method: "POST", body: "{}" });
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(
      "https://api.diyartaskargo.com.tr/public/kurumsal/giris",
      { method: "POST", body: "{}", signal: expect.any(AbortSignal) },
    );
  });
  it("preserves bearer authorization and does not switch hosts on 401", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 401 }));
    vi.stubGlobal("fetch", fetcher);
    const headers = { authorization: "Bearer test-token" };
    const response = await fetchPublic("/kurumsal/sorgula?tip=gonderen", { headers });
    expect(response?.status).toBe(401);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(
      "https://api.diyartaskargo.com.tr/public/kurumsal/sorgula?tip=gonderen",
      { headers, signal: expect.any(AbortSignal) },
    );
  });
});