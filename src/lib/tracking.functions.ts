import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { lookupPublic } from "./kargo-api";
import type { TrackingResult } from "./tracking";

const input = z.object({ irsno: z.string() });

/** Önizleme de statik siteyle aynı Sectorlink takip servisini kullanır. */
export const lookupKargo = createServerFn({ method: "GET" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }): Promise<TrackingResult> => {
    return lookupPublic(data.irsno);
  });
