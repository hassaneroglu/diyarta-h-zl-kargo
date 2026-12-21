/** Google Analytics 4: gtag.js yalnızca "Analitik" onayı verildiğinde yüklenir ve olay gönderir. */
import { canTrack, onConsentChange } from "./consent";

export const GA_MEASUREMENT_ID = "G-S6C4PP9MYG";

/** Sitedeki dönüşüm türlerinin GA4 olay adları. */
export const GA_EVENTS = {
  quote: "generate_lead",
  whatsapp: "whatsapp_click",
  call: "phone_click",
  tracking: "tracking_search",
} as const;
export type ConversionKind = keyof typeof GA_EVENTS;

type Win = { gtag?: (...args: unknown[]) => void } & Record<string, unknown>;
const win = () => window as unknown as Win;
let loaded = false;

function setEnabled(on: boolean) {
  // Google'ın resmî kapatma anahtarı: true iken bu ölçüm kimliğine hiçbir istek gönderilmez.
  win()[`ga-disable-${GA_MEASUREMENT_ID}`] = !on;
}

function load() {
  setEnabled(true);
  if (loaded) return;
  loaded = true;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
  const gtag = win().gtag;
  gtag?.("set", "developer_id.dZjgwMW", true);
  gtag?.("js", new Date());
  gtag?.("config", GA_MEASUREMENT_ID);
}

/** Kök bileşende bir kez çağrılır; onay değiştikçe ölçümü açar ya da kapatır. */
export function initAnalytics(): () => void {
  const sync = () => void canTrack("analytics").then((ok) => (ok ? load() : setEnabled(false)));
  sync();
  return onConsentChange(sync);
}

export function trackEvent(kind: ConversionKind, params: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  void canTrack("analytics").then((ok) => {
    if (!ok) return;
    load();
    win().gtag?.("event", GA_EVENTS[kind], params);
  });
}
