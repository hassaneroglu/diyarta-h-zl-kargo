/**
 * Kargo takip veri katmanı (Argem Deva DYS API). Arayüz yalnızca buradaki tipleri ve
 * `lookupKargo` sunucu fonksiyonunu (tracking.functions.ts) kullanır; API anahtarı tarayıcıya inmez.
 */
export const SAMPLE_IRSNO = "T3400163001/130";
const IRSNO_VALID = /^[A-Za-z0-9/\-. ]{3,40}$/;
export const isValidIrsno = (irsno: string) => IRSNO_VALID.test(irsno);

export type Kargo = {
  tasirno: string; irsno: string; tarih: string; gonderen_sube: string; alici_sube: string;
  hat_adi: string; plaka: string; toplamkg: string; ToplamDesi: string; durum_metni: string; iptal: boolean;
};
export type Hareket = { hareket_ref: string; tes_ref: string; transfer_sube: string; kontrol_kodu: string; kontrol_tarihi: string };
export type TrackingErrorStatus = 400 | 404 | 500 | 502;
export type TrackingResult =
  | { ok: true; kargo: Kargo; hareketler: Hareket[] }
  | { ok: false; status: TrackingErrorStatus; message: string };

export const TRACKING_ERRORS: Record<TrackingErrorStatus, string> = {
  400: "Geçersiz irsaliye numarası. Lütfen numarayı kontrol edip tekrar deneyin.",
  404: "Bu irsaliye numarasına ait kargo bulunamadı. Numarayı kontrol edin veya şubemizi arayın.",
  500: "Kargo takip sunucusunda bir hata oluştu. Lütfen biraz sonra tekrar deneyin.",
  502: "Kargo takip sunucusuna şu anda ulaşılamıyor. Lütfen birkaç saniye sonra tekrar deneyin.",
};
export const trackingError = (status: TrackingErrorStatus): TrackingResult => ({ ok: false, status, message: TRACKING_ERRORS[status] });

/** Sağlayıcıdan dönen HTTP durumunu ziyaretçiye gösterilecek hataya çevirir. */
export function errorForUpstreamStatus(status: number): TrackingResult {
  if (status === 400 || status === 404) return trackingError(status);
  if (status === 500) return trackingError(500);
  return trackingError(502);
}

/** null, undefined veya boş değerler "-" olarak gösterilir. */
export function dash(v: unknown): string {
  if (v === null || v === undefined) return "-";
  const s = String(v).trim();
  return s === "" ? "-" : s;
}

/** ISO benzeri tarihleri saat dilimi kaydırmadan GG.AA.YYYY SS:DD biçimine çevirir. */
export function formatDate(v: unknown): string {
  const s = dash(v);
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(s);
  if (!m) return s;
  const day = `${m[3]}.${m[2]}.${m[1]}`;
  return m[4] && m[5] && `${m[4]}:${m[5]}` !== "00:00" ? `${day} ${m[4]}:${m[5]}` : day;
}

const isTrue = (v: unknown) => v === true || v === 1 || v === "1" || v === "E" || (typeof v === "string" && v.toLowerCase() === "true");
const asRecord = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const refNum = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && /^\d+$/.test(v) ? Number(v) : null);
const sortKey = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v : "");

/** API yanıtını ({ kargo, hareketler }) arayüzün kullandığı düz yapıya çevirir. */
export function normalizeTracking(payload: unknown): TrackingResult {
  const root = asRecord(payload);
  if (!root["kargo"] || typeof root["kargo"] !== "object") return trackingError(404);
  const k = asRecord(root["kargo"]);
  const rows = Array.isArray(root["hareketler"]) ? root["hareketler"].map(asRecord) : [];
  const hareketler = rows
    .map((h, i) => ({ h, i, key: sortKey(h["kontrol_tarihi"]), ref: refNum(h["hareket_ref"]) }))
    // Tarihe göre; tarih yoksa artan hareket numarasına göre (eskiden yeniye).
    .sort((a, b) => {
      if (a.key && b.key && a.key !== b.key) return a.key.localeCompare(b.key);
      if (Boolean(a.key) !== Boolean(b.key)) return a.key ? -1 : 1;
      return a.ref !== null && b.ref !== null && a.ref !== b.ref ? a.ref - b.ref : a.i - b.i;
    })
    .map(({ h }) => ({
      hareket_ref: dash(h["hareket_ref"]), tes_ref: dash(h["tes_ref"]), transfer_sube: dash(h["transfer_sube"]),
      kontrol_kodu: dash(h["kontrol_kodu"]), kontrol_tarihi: formatDate(h["kontrol_tarihi"]),
    }));
  return {
    ok: true,
    kargo: {
      tasirno: dash(k["tasirno"]), irsno: dash(k["irsno"]), tarih: formatDate(k["tarih"]),
      gonderen_sube: dash(k["gonderen_sube"]), alici_sube: dash(k["alici_sube"]), hat_adi: dash(k["hat_adi"]),
      plaka: dash(k["plaka"]), toplamkg: dash(k["toplamkg"]), ToplamDesi: dash(k["ToplamDesi"]),
      durum_metni: dash(k["durum_metni"]), iptal: isTrue(k["iptal"]),
    },
    hareketler,
  };
}
