/**
 * Statik derlemede tarayıcının doğrudan çağırdığı herkese açık servis uçları.
 * Bu uçlar API anahtarı istemez; erişimi servis kendi alan adı (CORS) ve istek sınırıyla korur.
 */
import { errorForUpstreamStatus, isValidIrsno, normalizeTracking, trackingError, type TrackingResult } from "./tracking";

export const PUBLIC_API_BASE = (import.meta.env.VITE_KARGO_API_BASE ?? "https://api.diyartaskargo.com.tr/public").replace(/\/+$/, "");
export const TRACKING_API_URL = "https://api.diyartaskargo.com.tr/public/kargo-takip";
export const TOO_MANY_REQUESTS = "Çok fazla sorgu yapıldı. Lütfen bir dakika sonra tekrar deneyin.";

/** Sunucu uykudayken (soğuk başlangıç) 502/503/504 dönebilir; uyanana kadar birkaç kez denenir. */
export async function fetchPublic(path: string, init: RequestInit = {}, waitMs = 5000): Promise<Response | null> {
  let res: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, waitMs));
    try {
      res = await fetch(`${PUBLIC_API_BASE}${path}`, { ...init, signal: AbortSignal.timeout(25000) });
      if (![502, 503, 504].includes(res.status)) break;
    } catch {
      res = null;
    }
  }
  return res;
}

export async function lookupPublic(irsno: string): Promise<TrackingResult> {
  const v = irsno.trim();
  if (!isValidIrsno(v)) return trackingError(400);
  // Takip yalnızca Sectorlink'e gider; eski sunucu için bekleme/yeniden deneme yok.
  let res: Response;
  try {
    res = await fetch(`${TRACKING_API_URL}?irsno=${encodeURIComponent(v)}`, {
      headers: { accept: "application/json" }, signal: AbortSignal.timeout(12000),
    });
  } catch {
    return trackingError(502);
  }
  if (!res) return trackingError(502);
  if (res.status === 429) return { ok: false, status: 502, message: TOO_MANY_REQUESTS };
  if (!res.ok) return errorForUpstreamStatus(res.status);
  try {
    return normalizeTracking(await res.json());
  } catch {
    return trackingError(502);
  }
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const REF = /^[A-Za-z0-9_-]{1,40}$/;

/** Portal işlemini (action=giris|sorgula|tesellum|evrak) servis yoluna çevirir; geçersizse null. */
export function publicPortalPath(query: Record<string, string>): string | null {
  const { action, ref = "", ...rest } = query;
  if (action === "giris") return "/kurumsal/giris";
  if (action === "sorgula") {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(rest)) {
      if (!value) continue;
      if ((key === "baslangic" || key === "bitis") && !DATE.test(value)) return null;
      params.set(key, value);
    }
    return `/kurumsal/sorgula?${params.toString()}`;
  }
  if ((action === "tesellum" || action === "evrak") && REF.test(ref)) return `/kurumsal/${action}/${ref}`;
  return null;
}
