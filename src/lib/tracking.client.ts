import { apiFetch } from "./kargo-api";
import { errorForUpstreamStatus, normalizeTracking, trackingError, type TrackingResult } from "./tracking";

const VALID = /^[A-Za-z0-9/\-. ]{3,40}$/;

/** Kargo takip sorgusu (tarayıcıdan, anahtarsız). */
export async function lookupKargo(irsnoRaw: string): Promise<TrackingResult> {
  const irsno = irsnoRaw.trim();
  if (!VALID.test(irsno)) return trackingError(400);
  const res = await apiFetch(`/kargo-takip?irsno=${encodeURIComponent(irsno)}`, { headers: { accept: "application/json" } });
  if (!res) return trackingError(502);
  if (res.status === 429) return { ok: false, status: 502, message: "Çok fazla sorgu yapıldı. Lütfen bir dakika sonra tekrar deneyin." };
  if (!res.ok) return errorForUpstreamStatus(res.status);
  try {
    return normalizeTracking(await res.json());
  } catch {
    return trackingError(502);
  }
}
