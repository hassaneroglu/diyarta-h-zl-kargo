import { describe, it, expect } from "vitest";
import { dash, errorForUpstreamStatus, formatDate, normalizeTracking } from "./tracking";

describe("kargo takip yanıtı", () => {
  it("null ve boş alanlar '-' olur", () => {
    expect(dash(null)).toBe("-"); expect(dash(undefined)).toBe("-"); expect(dash("  ")).toBe("-"); expect(dash(0)).toBe("0");
    const r = normalizeTracking({ kargo: { irsno: "T3400163001/130", plaka: null, toplamkg: 120 }, hareketler: [{ hareket_ref: 5, tes_ref: null, transfer_sube: "" }] });
    if (!r.ok) throw new Error("beklenmedik hata");
    expect(r.kargo.irsno).toBe("T3400163001/130"); expect(r.kargo.plaka).toBe("-"); expect(r.kargo.toplamkg).toBe("120"); expect(r.kargo.iptal).toBe(false);
    expect(r.hareketler[0]).toEqual({ hareket_ref: "5", tes_ref: "-", transfer_sube: "-", kontrol_kodu: "-", kontrol_tarihi: "-" });
  });
  it("iptal true ise işaretlenir", () => {
    const r = normalizeTracking({ kargo: { iptal: true }, hareketler: null });
    expect(r.ok && r.kargo.iptal).toBe(true);
    expect(r.ok && r.hareketler).toEqual([]);
  });
  it("iptal E ise iptal rozeti için işaretlenir, H ise işaretlenmez", () => {
    for (const [iptal, expected] of [["E", true], ["H", false]] as const) {
      const r = normalizeTracking({ kargo: { iptal } });
      expect(r.ok && r.kargo.iptal).toBe(expected);
    }
  });
  it("hareketler kronolojik sıralanır", () => {
    const r = normalizeTracking({ kargo: {}, hareketler: [{ hareket_ref: "b", kontrol_tarihi: "2026-03-02T10:00:00" }, { hareket_ref: "c", kontrol_tarihi: null }, { hareket_ref: "a", kontrol_tarihi: "2026-03-01T08:30:00" }] });
    expect(r.ok && r.hareketler.map((h) => h.hareket_ref)).toEqual(["a", "b", "c"]);
    expect(r.ok && r.hareketler[0]?.kontrol_tarihi).toBe("01.03.2026 08:30");
  });
  it("tarihsiz hareketler hareket numarasına göre eskiden yeniye sıralanır", () => {
    const r = normalizeTracking({ kargo: {}, hareketler: [{ hareket_ref: 71985 }, { hareket_ref: 71983 }, { hareket_ref: 71984 }] });
    expect(r.ok && r.hareketler.map((h) => h.hareket_ref)).toEqual(["71983", "71984", "71985"]);
  });
  it("tarih saat dilimi kaydırılmadan biçimlenir", () => {
    expect(formatDate("2026-12-19T23:45:00.000Z")).toBe("19.12.2026 23:45"); expect(formatDate("2026-12-19")).toBe("19.12.2026"); expect(formatDate("19/12/2026")).toBe("19/12/2026");
  });
  it("kargo yoksa 404 döner", () => { expect(normalizeTracking({})).toMatchObject({ ok: false, status: 404 }); });
  it("sağlayıcı durumları Türkçe hataya çevrilir", () => {
    for (const [up, st] of [[400, 400], [404, 404], [500, 500], [502, 502], [503, 502], [401, 502]] as const) {
      const r = errorForUpstreamStatus(up);
      expect(r).toMatchObject({ ok: false, status: st });
      expect(!r.ok && r.message.length).toBeGreaterThan(10);
    }
  });
});
