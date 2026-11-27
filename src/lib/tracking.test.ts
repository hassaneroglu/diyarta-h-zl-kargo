import { describe, it, expect } from "vitest";
import { simulatedProvider } from "./tracking";
describe("kargo takip simülasyonu", () => {
  it("örnek kodu bulur", async () => { expect((await simulatedProvider.lookup("dyr123456"))?.status).toBe("Yolda"); });
  it("bilinmeyen kod için null döner", async () => { expect(await simulatedProvider.lookup("XXX")).toBeNull(); });
});
