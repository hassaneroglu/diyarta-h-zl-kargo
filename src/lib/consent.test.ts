import { beforeEach, describe, expect, it } from "vitest";
import { canTrack, needsAnswer, saveChoices } from "./consent";

describe("çerez onayı", () => {
  beforeEach(() => {
    localStorage.clear();
    (window as unknown as { consentAskEverywhere: boolean }).consentAskEverywhere = true;
  });

  it("ilk ziyarette analitik ve pazarlama kapalıdır ve bant sorulur", async () => {
    expect(await canTrack("analytics")).toBe(false);
    expect(await canTrack("advertising")).toBe(false);
    expect(await needsAnswer(["analytics", "advertising"])).toBe(true);
  });

  it("yalnızca onay verilen amaç çalışır; seçim localStorage'da saklanır", async () => {
    saveChoices({ analytics: "granted", advertising: "denied" });
    expect(await canTrack("analytics")).toBe(true);
    expect(await canTrack("advertising")).toBe(false);
    expect(await needsAnswer(["analytics", "advertising"])).toBe(false);
    expect(JSON.parse(localStorage.getItem("cookie_consent_advertising") ?? "{}").choice).toBe("denied");
  });
});
