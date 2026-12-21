import { lookupPublic } from "./kargo-api";
import { IS_STATIC } from "./runtime";
import { lookupKargo } from "./tracking.functions";
import type { TrackingResult } from "./tracking";

/** Kargo takip sorgusu: statik derlemede herkese açık servis ucu, aksi halde sunucu fonksiyonu. */
export function lookupTracking(irsno: string): Promise<TrackingResult> {
  return IS_STATIC ? lookupPublic(irsno) : lookupKargo({ data: { irsno } });
}
