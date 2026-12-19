import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { errorForUpstreamStatus, normalizeTracking, trackingError, type TrackingResult } from "./tracking";

const input = z.object({ irsno: z.string() });
const VALID = /^[A-Za-z0-9/\-. ]{3,40}$/;

/** Kargo takip sorgusu: API adresi ve anahtarı yalnızca sunucuda okunur. */
export const lookupKargo = createServerFn({ method: "GET" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }): Promise<TrackingResult> => {
    const irsno = data.irsno.trim();
    if (!VALID.test(irsno)) return trackingError(400);
    const base = process.env["KARGO_API_URL"];
    const key = process.env["KARGO_API_KEY"];
    if (!base || !key) {
      console.error("kargo-takip: KARGO_API_URL / KARGO_API_KEY tanımlı değil");
      return { ok: false, status: 500, message: "Kargo takip servisi henüz yapılandırılmadı. Lütfen şubemizi arayın." };
    }
    const url = `${base.replace(/\/+$/, "")}/api/kargo-takip?irsno=${encodeURIComponent(irsno)}`;
    // Sunucu uykudayken (soğuk başlangıç) ilk istekler 502/503 dönebilir; uyanana kadar birkaç kez denenir.
    let res: Response | undefined;
    for (let attempt = 0; attempt < 4; attempt++) {
      if (attempt > 0) await new Promise((r) => setTimeout(r, 5000));
      try {
        res = await fetch(url, { headers: { "x-api-key": key, accept: "application/json" }, signal: AbortSignal.timeout(30000) });
        if (![502, 503, 504].includes(res.status)) break;
      } catch (e) {
        console.error("kargo-takip: sunucuya ulaşılamadı", e instanceof Error ? e.name : "hata");
      }
    }
    if (!res) return trackingError(502);
    if (!res.ok) {
      console.error("kargo-takip: sağlayıcı durumu", res.status);
      return errorForUpstreamStatus(res.status);
    }
    try {
      return normalizeTracking(await res.json());
    } catch {
      return trackingError(502);
    }
  });
