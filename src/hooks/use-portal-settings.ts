import { useEffect, useState } from "react";

export type PortalTema = "acik" | "koyu";
export type PortalYazi = "kucuk" | "orta" | "buyuk";
export type PortalSettings = { tema: PortalTema; yazi: PortalYazi };

const KEY = "diyartas-portal-ayarlar";
const SIZES: Record<PortalYazi, string> = { kucuk: "14px", orta: "16px", buyuk: "18px" };

function read(): PortalSettings {
  const out: PortalSettings = { tema: "acik", yazi: "orta" };
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
    if (o["tema"] === "koyu") out.tema = "koyu";
    if (o["yazi"] === "kucuk" || o["yazi"] === "buyuk") out.yazi = o["yazi"];
  } catch { /* varsayılanlar */ }
  return out;
}

/** Portal teması ve yazı boyutu: localStorage'da kalıcıdır, yalnızca portal açıkken uygulanır (ssr:false rota). */
export function usePortalSettings() {
  const [settings, setSettings] = useState<PortalSettings>(read);
  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("dark", settings.tema === "koyu");
    el.style.fontSize = SIZES[settings.yazi];
    try { window.localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* depolama kapalı */ }
    return () => { el.classList.remove("dark"); el.style.fontSize = ""; };
  }, [settings]);
  return [settings, setSettings] as const;
}
