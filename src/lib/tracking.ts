/**
 * Kargo takip sağlayıcı katmanı. Argem Teknoloji (Deva DYS) API'si bağlandığında
 * yalnızca `devaProvider` gerçek bir sunucu çağrısıyla değiştirilir; arayüz aynı kalır.
 */
export type TrackingStep = { label: string; location: string; date: string; done: boolean };
export type TrackingResult = {
  code: string; status: string; from: string; to: string; cargoType: string; pieces: number; steps: TrackingStep[];
};
export interface TrackingProvider { lookup(code: string): Promise<TrackingResult | null> }

const STAGES = ["Kargo kabul edildi", "Transfer merkezinde", "Yolda", "Dağıtım şubesinde", "Teslim edildi"];
const SAMPLES: Record<string, { from: string; to: string; stage: number; type: string; pieces: number }> = {
  DYR123456: { from: "İstanbul / Bahçelievler", to: "Diyarbakır / Bağlar", stage: 2, type: "Koli", pieces: 3 },
  DYR654321: { from: "Diyarbakır / Bağlar", to: "İstanbul / Tuzla", stage: 4, type: "Palet", pieces: 1 },
  IRS2026001: { from: "İstanbul / Tuzla", to: "Şanlıurfa / Haliliye", stage: 3, type: "Parça eşya", pieces: 5 },
};
export const SAMPLE_CODES = Object.keys(SAMPLES);

export const simulatedProvider: TrackingProvider = {
  async lookup(raw) {
    const code = raw.trim().toUpperCase();
    await new Promise((r) => setTimeout(r, 600));
    const s = SAMPLES[code];
    if (!s) return null;
    const base = Date.now() - s.stage * 86400000 * 0.6;
    const locs = [s.from, "İstanbul Transfer", "E-90 Güzergahı", s.to, s.to];
    return {
      code, from: s.from, to: s.to, cargoType: s.type, pieces: s.pieces,
      status: STAGES[s.stage] ?? "",
      steps: STAGES.map((label, i) => ({
        label, location: locs[i] ?? "", done: i <= s.stage,
        date: i <= s.stage ? new Date(base + i * 86400000 * 0.6).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" }) : "—",
      })),
    };
  },
};
export const trackingProvider: TrackingProvider = simulatedProvider;
