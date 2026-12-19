import { canTrack } from "./consent";

export const MAIN_PHONE = "0412 251 04 04";
export const WHATSAPP = "905016009355";
export const tel = (p: string) => `tel:${p.replace(/\s/g, "").replace(/^0/, "+90")}`;
export const wa = (msg = "Merhaba, kargo fiyat teklifi almak istiyorum.", num = WHATSAPP) =>
  `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
export const waFromPhone = (p: string) => "90" + p.replace(/\s/g, "").replace(/^0/, "");

/** Google Ads dönüşüm izleme: gtag yüklüyse olay gönderir. */
export function trackConversion(kind: "call" | "whatsapp" | "quote" | "tracking") {
  // Pazarlama onayı yoksa hiçbir dönüşüm olayı gönderilmez.
  void canTrack("advertising").then((ok) => {
    if (!ok) return;
    const w = window as unknown as { gtag?: (...a: unknown[]) => void; dataLayer?: unknown[] };
    w.gtag?.("event", "conversion_" + kind);
    w.dataLayer?.push({ event: "conversion_" + kind });
  });
}

export const branches = [
  { name: "Diyarbakır Merkez", address: "Bağlar / Eski Buğday Pazarı, Diyarbakır", phones: ["0412 251 04 04", "0501 600 93 55"], mobile: "0501 600 93 55" },
  { name: "İstanbul Avrupa Şubesi", address: "Basın Ekspres Yolu, Cemal Ulusoy Cd., Bahçelievler, İstanbul", phones: ["0212 693 03 21", "0501 600 93 55"], mobile: "0501 600 93 55" },
  { name: "İstanbul Anadolu Şubesi", address: "Anadolu Mah. Kibar Sk., Tuzla, İstanbul", phones: ["0507 111 99 44", "0538 242 41 18"], mobile: "0507 111 99 44" },
  { name: "Şanlıurfa Şubesi", address: "Mevlana Cd., Haliliye, Şanlıurfa", phones: ["0542 447 54 54"], mobile: "0542 447 54 54" },
];
export const mapUrl = (a: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("Diyartaş Kargo " + a)}`;

/** Ana sayfadaki hızlı arama şeridinde gösterilen şube telefonları. */
export const branchPhones = [
  { name: "Diyarbakır", phones: ["0501 600 93 55", "0533 263 99 55"] },
  { name: "İstanbul Avrupa", phones: ["0212 698 03 21", "0212 693 03 21"] },
  { name: "İstanbul Anadolu", phones: ["0507 111 99 44", "0538 242 41 18"] },
  { name: "Şanlıurfa", phones: ["0542 447 54 54", "0541 312 91 90"] },
];

/** Veri sorumlusu (çerez politikası ve KVKK aydınlatma metni). */
export const COMPANY = {
  title: "SUR DİYAR TAŞIMACILIK KARGO LOJİSTİK SAN. VE TİC. LTD. ŞTİ.",
  address: "Bağlar / Eski Buğday Pazarı, Diyarbakır",
  email: "info@diyartaskargo.com.tr",
  phone: MAIN_PHONE,
};
