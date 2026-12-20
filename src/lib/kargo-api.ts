/**
 * Statik (Sectorlink) sürüm: tarayıcı doğrudan Render'daki diyartas-kargo-api'nin /public uçlarını çağırır.
 * Bu dosyada ve sitede hiçbir API anahtarı yoktur; koruma Render tarafında CORS, hız sınırı ve portal tokenıdır.
 */
export const KARGO_API_BASE = String(import.meta.env["VITE_KARGO_API_BASE"] ?? "https://diyartas-kargo-api.onrender.com/public").replace(/\/+$/, "");

/** Render ücretsiz planda uyurken 502/503/504 dönebilir; uyanana kadar birkaç kez denenir. */
export async function apiFetch(path: string, init: RequestInit = {}, waitMs = 5000): Promise<Response | null> {
  let res: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, waitMs));
    try {
      res = await fetch(`${KARGO_API_BASE}${path}`, { ...init, signal: AbortSignal.timeout(25000) });
      if (![502, 503, 504].includes(res.status)) break;
    } catch {
      res = null;
    }
  }
  return res;
}
