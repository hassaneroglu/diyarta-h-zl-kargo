/**
 * Kurumsal Müşteri Portalı veri katmanı. Tarayıcı yalnızca /api/kurumsal-portal adresini çağırır;
 * API adresi ve anahtarı sunucuda kalır. Buradaki yardımcılar saf fonksiyonlardır (test edilir).
 */
import { dash, formatDate } from "./tracking";

export type PortalTip = "gonderen" | "alici" | "taahhutcu";
export type Musteri = { kodu: string; adi: string; subeismi: string; donem: string };
export type PortalSession = { token: string; musteri: Musteri };
export type PortalRow = Record<string, unknown>;
export type PortalList = { kayitlar: PortalRow[]; toplam: number };
export type PortalErrorStatus = 400 | 401 | 404 | 500 | 502;

export const PORTAL_TIPS: readonly PortalTip[] = ["gonderen", "alici", "taahhutcu"];
export const TIP_LABELS: Record<PortalTip, string> = {
  gonderen: "Gönderen Olarak Sorgula",
  alici: "Alıcı Olarak Sorgula",
  taahhutcu: "Taahhütçü Olarak Sorgula",
};
export const DURUMLAR = ["Şehirler Arası Araçta", "Teslim Edildi"] as const;
export const PAGE_SIZES = [25, 50, 100] as const;

export const PORTAL_ERRORS: Record<PortalErrorStatus, string> = {
  400: "Gönderilen bilgiler eksik veya hatalı. Lütfen alanları kontrol edip tekrar deneyin.",
  401: "Oturumunuz geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.",
  404: "Kayıt bulunamadı.",
  500: "Sunucuda bir hata oluştu. Lütfen biraz sonra tekrar deneyin.",
  502: "Sunucuya şu anda ulaşılamıyor. Lütfen birkaç saniye sonra tekrar deneyin.",
};
export const LOGIN_FAILED = "Müşteri kodu veya şifre hatalı.";

export const asRecord = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Varsayılan tarih aralığı: bugün ve önceki 15 gün. */
export function defaultRange(today: Date = new Date()): { baslangic: string; bitis: string } {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 15);
  return { baslangic: ymd(start), bitis: ymd(today) };
}
export const isYmd = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Giriş yanıtını ({ token, musteri }) oturum bilgisine çevirir; eksikse null. */
export function parseLogin(payload: unknown): PortalSession | null {
  const root = asRecord(payload);
  const token = root["token"];
  if (typeof token !== "string" || !token) return null;
  const m = asRecord(root["musteri"]);
  const s = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
  return { token, musteri: { kodu: s(m["kodu"]), adi: s(m["adi"]), subeismi: s(m["subeismi"]), donem: s(m["donem"]) } };
}

const LIST_KEYS = ["kayitlar", "data", "sonuclar", "sonuc", "rows", "liste", "kargolar", "items"];
const TOTAL_KEYS = ["toplam", "toplam_kayit", "toplamKayit", "total", "count", "kayit_sayisi"];
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && /^\d+$/.test(v) ? Number(v) : null);

/** Sorgu yanıtından kayıt listesini ve toplam kayıt sayısını çıkarır. */
export function extractList(payload: unknown): PortalList {
  const root = asRecord(payload);
  let list: unknown[] = Array.isArray(payload) ? payload : [];
  if (!Array.isArray(payload)) {
    const named = LIST_KEYS.map((k) => root[k]).find(Array.isArray);
    list = named ?? Object.values(root).find(Array.isArray) ?? [];
  }
  const kayitlar = list.filter((r): r is PortalRow => Boolean(r) && typeof r === "object" && !Array.isArray(r));
  const sources = [root, asRecord(root["sayfalama"]), asRecord(root["pagination"]), asRecord(root["meta"])];
  let toplam: number | null = null;
  for (const src of sources) {
    for (const k of TOTAL_KEYS) {
      toplam ??= num(src[k]);
    }
  }
  return { kayitlar, toplam: Math.max(toplam ?? 0, kayitlar.length) };
}

export type PortalColumn = { id: string; label: string; keys: readonly string[]; date?: true };
export const COLUMNS: readonly PortalColumn[] = [
  { id: "takip", label: "TAKİP NO", keys: ["takip_no", "takipno", "tasirno"] },
  { id: "durum", label: "DURUM", keys: ["durum_metni", "durum", "durum_adi"] },
  { id: "gonderen_sube", label: "GÖNDEREN ŞUBE", keys: ["gonderen_sube", "gonderen_sube_adi", "cikis_sube"] },
  { id: "gonderici_adi", label: "GÖNDERİCİ ADI", keys: ["gonderici_adi", "gonderici_unvan", "gonderen_adi", "gonderici"] },
  { id: "gonderici_il", label: "GÖNDERİCİ İL", keys: ["gonderici_il", "gonderen_il"] },
  { id: "alici_sube", label: "ALICI ŞUBE", keys: ["alici_sube", "alici_sube_adi", "varis_sube"] },
  { id: "alici_adi", label: "ALICI ADI", keys: ["alici_adi", "alici_unvan", "alici"] },
  { id: "alici_il", label: "ALICI İL", keys: ["alici_il"] },
  { id: "tarih", label: "TARİH", keys: ["tarih", "kayit_tarihi", "tes_tarih"], date: true },
  { id: "teslim_tarihi", label: "TESLİM TARİHİ", keys: ["teslim_tarihi", "teslim_tarih", "teslimat_tarihi"], date: true },
  { id: "irsaliye_no", label: "İRSALİYE NO", keys: ["irsaliye_no", "irsno"] },
];

function pick(row: PortalRow, keys: readonly string[]): unknown {
  for (const k of keys) {
    const v = row[k];
    if (v !== null && v !== undefined && String(v).trim() !== "") return v;
  }
  const lower = new Map(Object.entries(row).map(([k, v]) => [k.toLowerCase(), v]));
  for (const k of keys) {
    const v = lower.get(k.toLowerCase());
    if (v !== null && v !== undefined && String(v).trim() !== "") return v;
  }
  return null;
}

/** Bir satırın sütun değeri; boş alanlar `empty` (varsayılan "-") olur. */
export function cell(row: PortalRow, col: PortalColumn, empty = "-"): string {
  const v = pick(row, col.keys);
  if (v === null) return empty;
  return col.date ? formatDate(v) : dash(v);
}

/** Tesellüm fişi ve evrak için kullanılan kayıt referansı. */
export function rowRef(row: PortalRow): string | null {
  const v = pick(row, ["ref", "tes_ref", "tesellum_ref", "id"]);
  const s = v === null ? "" : String(v).trim();
  return /^[A-Za-z0-9_-]{1,40}$/.test(s) ? s : null;
}
export const hasEvrak = (row: PortalRow) => row["evrak_var_mi"] === 1 || row["evrak_var_mi"] === "1";
export const isDelivered = (durum: string) => durum.toLocaleLowerCase("tr").includes("teslim edildi");

/** Excel'in Türkçe ayarlarla doğrudan açtığı, noktalı virgülle ayrılmış CSV. */
export function toCsv(columns: readonly PortalColumn[], rows: readonly PortalRow[]): string {
  const esc = (s: string) => {
    const safe = /^[=+@]/.test(s) ? `'${s}` : s;
    return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const lines = [columns.map((c) => esc(c.label)).join(";"), ...rows.map((r) => columns.map((c) => esc(cell(r, c, ""))).join(";"))];
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

/** Tesellüm yanıtını fiş başlığı ve satır listesine ayırır. */
export function tesellumParts(payload: unknown): { head: PortalRow; satirlar: PortalRow[] } {
  const root = asRecord(payload);
  const inner = ["tesellum", "fis", "kargo", "data"].map((k) => root[k]).find((v) => v && typeof v === "object" && !Array.isArray(v));
  const head = inner ? asRecord(inner) : root;
  const list = [...Object.values(root), ...Object.values(head)].find(Array.isArray) ?? [];
  return { head, satirlar: list.filter((r): r is PortalRow => Boolean(r) && typeof r === "object" && !Array.isArray(r)) };
}
/** Fiş alanı; boş değerler "-" olur, ISO tarihler GG.AA.YYYY biçimine çevrilir. */
export const field = (row: PortalRow, key: string): string => formatDate(row[key]);
