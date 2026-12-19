import { describe, it, expect } from "vitest";
import { COLUMNS, cell, defaultRange, extractList, hasEvrak, isDelivered, parseLogin, rowRef, tesellumParts, toCsv } from "./portal";

const col = (id: string) => {
  const c = COLUMNS.find((x) => x.id === id);
  if (!c) throw new Error(id);
  return c;
};

describe("kurumsal portal", () => {
  it("varsayılan tarih aralığı son 15 gündür", () => {
    expect(defaultRange(new Date(2026, 11, 19))).toEqual({ baslangic: "2026-12-04", bitis: "2026-12-19" });
    expect(defaultRange(new Date(2026, 0, 5))).toEqual({ baslangic: "2025-12-21", bitis: "2026-01-05" });
  });
  it("giriş yanıtından token ve müşteri bilgisi alınır", () => {
    expect(parseLogin({ token: "abc", musteri: { kodu: "N34001531", adi: "FUAT TAŞIMACILIK", subeismi: "AVRUPA", donem: 2026 } }))
      .toEqual({ token: "abc", musteri: { kodu: "N34001531", adi: "FUAT TAŞIMACILIK", subeismi: "AVRUPA", donem: "2026" } });
    expect(parseLogin({ musteri: {} })).toBeNull();
  });
  it("yalnızca evrak_var_mi 1 olan kayıtta evrak simgesi çıkar", () => {
    expect(hasEvrak({ evrak_var_mi: 1 })).toBe(true);
    expect(hasEvrak({ evrak_var_mi: 0 })).toBe(false);
    expect(hasEvrak({})).toBe(false);
  });
  it("yalnızca Teslim Edildi durumu yeşil rozet alır", () => {
    expect(isDelivered("Teslim Edildi")).toBe(true);
    expect(isDelivered("TESLİM EDİLDİ")).toBe(true);
    expect(isDelivered("Şehirler Arası Araçta")).toBe(false);
  });
  it("kayıt listesi ve toplam sayı çıkarılır, boş alanlar '-' olur", () => {
    const r = extractList({ kayitlar: [{ takip_no: "T1", alici_adi: null, tarih: "2026-12-10T00:00:00" }, null], toplam: 42 });
    expect(r.toplam).toBe(42);
    expect(r.kayitlar).toHaveLength(1);
    const row = r.kayitlar[0] ?? {};
    expect(cell(row, col("takip"))).toBe("T1");
    expect(cell(row, col("alici_adi"))).toBe("-");
    expect(cell(row, col("tarih"))).toBe("10.12.2026");
    expect(extractList([{ a: 1 }]).toplam).toBe(1);
    expect(extractList(null)).toEqual({ kayitlar: [], toplam: 0 });
  });
  it("kayıt referansı güvenli değilse kullanılmaz", () => {
    expect(rowRef({ ref: 12345 })).toBe("12345");
    expect(rowRef({ ref: "../x" })).toBeNull();
    expect(rowRef({})).toBeNull();
  });
  it("tesellüm fişi başlık ve satırlara ayrılır", () => {
    const t = tesellumParts({ takip_no: "T1", teslim_adi: null, teslim_tarihi: "2026-12-11", satirlar: [{ cinsi: "KOLİ", miktar: 3, birim: "ADET" }] });
    expect(t.head["takip_no"]).toBe("T1");
    expect(t.satirlar).toEqual([{ cinsi: "KOLİ", miktar: 3, birim: "ADET" }]);
    expect(tesellumParts({ tesellum: { takip_no: "T2" } }).head["takip_no"]).toBe("T2");
  });
  it("CSV dışa aktarım başlık ve kaçışları içerir", () => {
    const csv = toCsv([col("takip"), col("alici_adi")], [{ takip_no: "T1", alici_adi: 'ABC; "LTD"' }, { takip_no: "=1+1" }]);
    expect(csv).toBe('\uFEFFTAKİP NO;ALICI ADI\r\nT1;"ABC; ""LTD"""\r\n\'=1+1;\r\n');
  });
});
