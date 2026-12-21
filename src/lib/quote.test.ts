import { describe, expect, it } from "vitest";
import { buildQuoteMessage, quoteWhatsAppUrl } from "./quote";
import { GA_EVENTS, GA_MEASUREMENT_ID } from "./analytics";
import { publicPortalPath } from "./kargo-api";
import { branches, tel } from "./site";
import { PAGES, seoTags } from "./seo";

const form = {
  request_type: "teklif" as const, from_city: "İstanbul", from_district: "Tuzla", to_city: "Diyarbakır",
  cargo_type: "Palet", weight: "250 kg", full_name: "Ali Veli", phone: "0532 000 00 00", note: "Acil & kırılacak",
};

describe("teklif formu → WhatsApp", () => {
  it("tüm alanları Türkçe mesaja yazar ve 905016009355 hattına yönlendirir", () => {
    const url = quoteWhatsAppUrl(form);
    expect(url.startsWith("https://wa.me/905016009355?text=")).toBe(true);
    const text = new URL(url).searchParams.get("text");
    expect(text).toBe(buildQuoteMessage(form));
    for (const part of ["Çıkış ili: İstanbul", "Çıkış ilçesi: Tuzla", "Varış ili: Diyarbakır", "Yük tipi: Palet", "Ağırlık / Desi: 250 kg", "Ad Soyad: Ali Veli", "Telefon: 0532 000 00 00", "Not: Acil & kırılacak"]) {
      expect(text).toContain(part);
    }
  });
  it("boş bırakılan alanları - ile gösterir, kurye talebini ayırır", () => {
    const text = buildQuoteMessage({ ...form, request_type: "kurye", from_district: "", weight: undefined, note: " " });
    expect(text).toContain("Kurye Çağırma Talebi");
    expect(text).toContain("Çıkış ilçesi: -");
    expect(text).toContain("Ağırlık / Desi: -");
    expect(text).toContain("Not: -");
  });
});

describe("GA4", () => {
  it("ölçüm kimliği ve olay adları", () => {
    expect(GA_MEASUREMENT_ID).toBe("G-S6C4PP9MYG");
    expect(GA_EVENTS.quote).toBe("generate_lead");
    expect(GA_EVENTS.whatsapp).toBe("whatsapp_click");
    expect(GA_EVENTS.call).toBe("phone_click");
  });
});

describe("İstanbul Anadolu telefonu", () => {
  it("ana numara 0538 242 41 18 ve bağlantısı tel:+905382424118", () => {
    const anadolu = branches.find((b) => b.name.includes("Anadolu"));
    expect(anadolu?.phones[0]).toBe("0538 242 41 18");
    expect(tel(anadolu?.phones[0] ?? "")).toBe("tel:+905382424118");
  });
});

describe("kök dizin adresleri", () => {
  it("her sayfanın canonical ve og:url değeri /demo öneki olmadan kök alan adındadır", () => {
    for (const path of Object.keys(PAGES) as (keyof typeof PAGES)[]) {
      const tags = seoTags(path);
      expect(tags.canonical).toBe("https://diyartaskargo.com.tr" + (path === "/" ? "/" : path));
      expect(tags.meta).toContainEqual({ property: "og:url", content: tags.canonical });
    }
    expect(seoTags("/").title).toBe("Diyartaş Kargo | İstanbul – Diyarbakır Ambar ve Kargo Taşımacılığı");
  });
});

describe("statik derleme portal yolları", () => {
  it("işlemleri herkese açık servis yollarına çevirir, geçersiz girdiyi reddeder", () => {
    expect(publicPortalPath({ action: "giris" })).toBe("/kurumsal/giris");
    expect(publicPortalPath({ action: "sorgula", tip: "gonderen", baslangic: "2026-12-01", bitis: "2026-12-15", durum: "" })).toBe("/kurumsal/sorgula?tip=gonderen&baslangic=2026-12-01&bitis=2026-12-15");
    expect(publicPortalPath({ action: "sorgula", tip: "alici", baslangic: "01.12.2026" })).toBeNull();
    expect(publicPortalPath({ action: "tesellum", ref: "294230" })).toBe("/kurumsal/tesellum/294230");
    expect(publicPortalPath({ action: "evrak", ref: "../x" })).toBeNull();
  });
});
