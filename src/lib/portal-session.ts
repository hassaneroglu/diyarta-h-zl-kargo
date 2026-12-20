/** Portal oturumu (tarayıcı): yalnızca olay işleyicilerinde, useEffect'te veya ssr:false rotalarda çağrılır. */
import type { QueryClient } from "@tanstack/react-query";
import { apiFetch } from "./kargo-api";
import { PORTAL_ERRORS, asRecord, extractList, parseLogin, type PortalList, type PortalSession } from "./portal";

const KEY = "diyartas-portal-oturum";

function stores(): Storage[] {
  const out: Storage[] = [];
  try { out.push(window.localStorage); } catch { /* depolama kapalı */ }
  try { out.push(window.sessionStorage); } catch { /* depolama kapalı */ }
  return out;
}

export function readSession(): PortalSession | null {
  if (typeof window === "undefined") return null;
  for (const s of stores()) {
    try {
      const raw = s.getItem(KEY);
      const session = raw ? parseLogin(JSON.parse(raw)) : null;
      if (session) return session;
    } catch { /* bozuk kayıt yok sayılır */ }
  }
  return null;
}
export function clearSession() {
  for (const s of stores()) { try { s.removeItem(KEY); } catch { /* yok say */ } }
}
/** "Beni Hatırla" seçiliyse localStorage, değilse sekme kapanınca silinen sessionStorage. */
export function saveSession(session: PortalSession, remember: boolean) {
  clearSession();
  const target = remember ? window.localStorage : window.sessionStorage;
  target.setItem(KEY, JSON.stringify(session));
}

/** Çıkışta ve yeni girişte önceki müşterinin önbellekteki portal verisi silinir. */
export function clearPortalCache(queryClient: QueryClient) {
  queryClient.removeQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("portal-") });
}

export class PortalError extends Error {
  constructor(readonly status: number, message: string) { super(message); this.name = "PortalError"; }
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const REF = /^\d{1,12}$/;

/** Eski /api/kurumsal-portal ara katmanının yaptığı denetimler artık burada, tarayıcıda yapılır. */
function pathFor(query: Record<string, string>): string {
  const { action, ref = "", ...rest } = query;
  if (action === "giris") return "/kurumsal/giris";
  if (action === "sorgula") {
    const out = new URLSearchParams();
    for (const [k, v] of Object.entries(rest)) {
      if (!v) continue;
      if ((k === "baslangic" || k === "bitis") && !DATE.test(v)) throw new PortalError(400, PORTAL_ERRORS[400]);
      out.set(k, k === "limit" ? String(Math.min(100, Math.max(1, Number(v) || 100))) : v);
    }
    return `/kurumsal/sorgula?${out.toString()}`;
  }
  if ((action === "tesellum" || action === "evrak") && REF.test(ref)) return `/kurumsal/${action}/${ref}`;
  throw new PortalError(400, PORTAL_ERRORS[400]);
}

async function call(query: Record<string, string>, init: RequestInit): Promise<Response> {
  const res = await apiFetch(pathFor(query), init, 4000);
  if (!res) throw new PortalError(502, PORTAL_ERRORS[502]);
  if (res.status === 429) throw new PortalError(429, "Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.");
  if (res.ok) {
    if (query["action"] === "evrak" && !/^image\/(jpeg|png|gif|webp)\b/i.test(res.headers.get("content-type") ?? "")) {
      throw new PortalError(502, PORTAL_ERRORS[502]);
    }
    return res;
  }
  let message = PORTAL_ERRORS[res.status === 400 || res.status === 401 || res.status === 404 || res.status === 500 ? res.status : 502];
  try {
    const text = asRecord(await res.json())["error"];
    if (typeof text === "string" && text.trim() && text.length <= 200) message = text.trim();
  } catch { /* hazır mesaj */ }
  throw new PortalError(res.status, message);
}
const bearer = (token: string) => ({ headers: { authorization: `Bearer ${token}` } });

export async function portalLogin(creds: { musteri_kodu: string; sifre: string; donem: string }): Promise<PortalSession> {
  const res = await call({ action: "giris" }, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(creds) });
  const session = parseLogin(await res.json());
  if (!session) throw new PortalError(502, PORTAL_ERRORS[502]);
  return session;
}
export async function portalSorgula(token: string, params: Record<string, string>): Promise<PortalList> {
  const res = await call({ action: "sorgula", ...params }, bearer(token));
  return extractList(await res.json());
}
export async function portalTesellum(token: string, ref: string): Promise<unknown> {
  return (await call({ action: "tesellum", ref }, bearer(token))).json();
}
export async function portalEvrak(token: string, ref: string): Promise<Blob> {
  return (await call({ action: "evrak", ref }, bearer(token))).blob();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
