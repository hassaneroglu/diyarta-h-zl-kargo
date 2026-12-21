import { wa } from "./site";

export type QuoteData = {
  request_type: "teklif" | "kurye";
  from_city: string;
  from_district?: string | undefined;
  to_city: string;
  cargo_type: string;
  weight?: string | undefined;
  full_name: string;
  phone: string;
  note?: string | undefined;
};

const val = (v: string | undefined) => (v && v.trim() ? v.trim() : "-");

/** Teklif / kurye formunu WhatsApp'ta okunaklı, satır satır bir Türkçe mesaja çevirir. */
export function buildQuoteMessage(d: QuoteData): string {
  return [
    d.request_type === "kurye" ? "*Kurye Çağırma Talebi*" : "*Hızlı Fiyat Teklifi Talebi*",
    "",
    `Çıkış ili: ${val(d.from_city)}`,
    `Çıkış ilçesi: ${val(d.from_district)}`,
    `Varış ili: ${val(d.to_city)}`,
    `Yük tipi: ${val(d.cargo_type)}`,
    `Ağırlık / Desi: ${val(d.weight)}`,
    `Ad Soyad: ${val(d.full_name)}`,
    `Telefon: ${val(d.phone)}`,
    `Not: ${val(d.note)}`,
  ].join("\n");
}

/** Hazır mesajla WhatsApp sohbetini açan bağlantı (merkez WhatsApp hattı). */
export const quoteWhatsAppUrl = (d: QuoteData) => wa(buildQuoteMessage(d));
