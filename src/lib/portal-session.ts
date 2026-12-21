/** Portal oturumu (tarayıcı): yalnızca olay işleyicilerinde, useEffect'te veya ssr:false rotalarda çağrılır. */
import type { QueryClient } from "@tanstack/react-query";
import { fetchPublic, publicPortalPath, TOO_MANY_REQUESTS } from "./kargo-api";
import { IS_STATIC } from "./runtime";
import { LOGIN_FAILED, PORTAL_ERRORS, asRecord, extractList, parseLogin, type PortalList, type PortalSession } from "./portal";

const KEY = "diyartas-portal-oturum";
const API = "/api/kurumsal-portal";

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

/** Statik derlemede doğrudan herkese açık servis ucuna, aksi halde sitenin kendi sunucu ucuna gider. */
async function send(query: Record<string, string>, init: RequestInit): Promise<Response | null> {
  if (IS_STATIC) {
    const path = publicPortalPath(query);
    if (!path) throw new PortalError(400, PORTAL_ERRORS[400]);
    return fetchPublic(path, init, 4000);
  }
  try {
    return await fetch(`${API}?${new URLSearchParams(query).toString()}`, init);
  } catch {
    return null;
  }
}

async function call(query: Record<string, string>, init: RequestInit): Promise<Response> {
  const res = await send(query, init);
  if (!res) throw new PortalError(502, PORTAL_ERRORS[502]);
  if (res.status === 429) throw new PortalError(429, TOO_MANY_REQUESTS);
  if (res.ok) {
    if (IS_STATIC && query["action"] === "evrak" && !/^image\//i.test(res.headers.get("content-type") ?? "")) throw new PortalError(502, PORTAL_ERRORS[502]);
    return res;
  }
  let message = res.status === 401 && query["action"] === "giris" ? LOGIN_FAILED : PORTAL_ERRORS[res.status === 400 || res.status === 401 || res.status === 404 || res.status === 500 ? res.status : 502];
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
