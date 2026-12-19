import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { LOGIN_FAILED, PORTAL_ERRORS, PORTAL_TIPS, asRecord, extractList, parseLogin, type PortalErrorStatus } from "@/lib/portal";

/**
 * Kurumsal portal vekil ucu: API adresi/anahtarı yalnızca burada okunur, tarayıcıdan gelen
 * `Authorization: Bearer <token>` başlığı sağlayıcıya aynen iletilir. Yetki denetimini sağlayıcı yapar.
 */
const NO_STORE = { "cache-control": "private, no-store" };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
const fail = (status: PortalErrorStatus, message?: string) => json({ error: message ?? PORTAL_ERRORS[status] }, status);

const loginInput = z.object({
  musteri_kodu: z.string().trim().min(1).max(30),
  sifre: z.string().min(1).max(100),
  donem: z.string().trim().regex(/^\d{4}$/),
});
const REF = /^[A-Za-z0-9_-]{1,40}$/;
const BEARER = /^Bearer [A-Za-z0-9._~+/=-]{8,4000}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

type Upstream = { method: "GET" | "POST"; auth?: string; body?: string; accept?: string };

/** Sunucu uykudayken (soğuk başlangıç) 502/503/504 dönebilir; uyanana kadar birkaç kez denenir. */
async function upstream(path: string, opts: Upstream): Promise<Response | null> {
  const base = process.env["KARGO_API_URL"];
  const key = process.env["KARGO_API_KEY"];
  if (!base || !key) {
    console.error("kurumsal-portal: KARGO_API_URL / KARGO_API_KEY tanımlı değil");
    return null;
  }
  const headers: Record<string, string> = { "x-api-key": key, accept: opts.accept ?? "application/json" };
  if (opts.auth) headers["authorization"] = opts.auth;
  if (opts.body) headers["content-type"] = "application/json";
  const url = `${base.replace(/\/+$/, "")}${path}`;
  let res: Response | undefined;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 4000));
    try {
      res = await fetch(url, { method: opts.method, headers, signal: AbortSignal.timeout(20000), ...(opts.body ? { body: opts.body } : {}) });
      if (![502, 503, 504].includes(res.status)) break;
    } catch (e) {
      console.error("kurumsal-portal: sunucuya ulaşılamadı", e instanceof Error ? e.name : "hata");
    }
  }
  return res ?? null;
}

/** Sağlayıcı hatasını Türkçe mesaja çevirir; 4xx için sağlayıcının kendi açıklaması korunur. */
async function upstreamError(res: Response, action: string): Promise<Response> {
  console.error("kurumsal-portal: sağlayıcı durumu", action, res.status);
  const status: PortalErrorStatus = res.status === 400 || res.status === 401 || res.status === 404 || res.status === 500 ? res.status : 502;
  let message = status === 401 && action === "giris" ? LOGIN_FAILED : PORTAL_ERRORS[status];
  if (status < 500) {
    try {
      const text = asRecord(await res.json())["error"];
      if (typeof text === "string" && text.trim() && text.length <= 200) message = text.trim();
    } catch { /* gövde JSON değil: hazır mesaj kullanılır */ }
  }
  return fail(status, message);
}

async function readJson(res: Response): Promise<unknown> {
  try { return await res.json(); } catch { return undefined; }
}

export const Route = createFileRoute("/api/kurumsal-portal")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (new URL(request.url).searchParams.get("action") !== "giris") return fail(400);
        let raw: unknown;
        try { raw = await request.json(); } catch { return fail(400); }
        const parsed = loginInput.safeParse(raw);
        if (!parsed.success) return fail(400, "Müşteri kodu, şifre ve 4 haneli dönem zorunludur.");
        const res = await upstream("/api/kurumsal/giris", { method: "POST", body: JSON.stringify(parsed.data) });
        if (!res) return fail(502);
        if (!res.ok) return upstreamError(res, "giris");
        const session = parseLogin(await readJson(res));
        return session ? json(session) : fail(502);
      },
      GET: async ({ request }) => {
        const q = new URL(request.url).searchParams;
        const action = q.get("action");
        const auth = request.headers.get("authorization") ?? "";
        if (!BEARER.test(auth)) return fail(401);

        if (action === "sorgula") {
          const tip = q.get("tip") ?? "";
          if (!PORTAL_TIPS.some((t) => t === tip)) return fail(400);
          const out = new URLSearchParams({ tip });
          for (const k of ["baslangic", "bitis"] as const) {
            const v = q.get(k);
            if (v) { if (!DATE.test(v)) return fail(400); out.set(k, v); }
          }
          const durum = (q.get("durum") ?? "").trim().slice(0, 60);
          const arama = (q.get("arama") ?? "").trim().slice(0, 80);
          if (durum) out.set("durum", durum);
          if (arama) out.set("arama", arama);
          const int = (k: string, def: number, max: number) => {
            const n = Number(q.get(k) ?? def);
            return String(Number.isInteger(n) && n >= 1 ? Math.min(n, max) : def);
          };
          out.set("sayfa", int("sayfa", 1, 100000));
          out.set("limit", int("limit", 100, 500));
          const res = await upstream(`/api/kurumsal/sorgula?${out.toString()}`, { method: "GET", auth });
          if (!res) return fail(502);
          if (!res.ok) return upstreamError(res, action);
          const body = await readJson(res);
          return body === undefined ? fail(502) : json(extractList(body));
        }

        const ref = q.get("ref") ?? "";
        if (action === "tesellum") {
          if (!REF.test(ref)) return fail(400);
          const res = await upstream(`/api/kurumsal/tesellum/${encodeURIComponent(ref)}`, { method: "GET", auth });
          if (!res) return fail(502);
          if (!res.ok) return upstreamError(res, action);
          const body = await readJson(res);
          return body === undefined ? fail(502) : json(body);
        }
        if (action === "evrak") {
          if (!REF.test(ref)) return fail(400);
          const res = await upstream(`/api/kurumsal/evrak/${encodeURIComponent(ref)}`, { method: "GET", auth, accept: "image/*" });
          if (!res) return fail(502);
          if (!res.ok) return upstreamError(res, action);
          const type = res.headers.get("content-type") ?? "";
          if (!/^image\/(jpeg|png|gif|webp)\b/i.test(type)) return fail(502);
          return new Response(res.body, { headers: { ...NO_STORE, "content-type": type, "x-content-type-options": "nosniff" } });
        }
        return fail(400);
      },
    },
  },
});
