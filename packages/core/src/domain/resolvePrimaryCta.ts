import type { BriefV1 } from "@storefront-demo/contracts";

export function resolvePrimaryCta(brief: BriefV1): string {
  return brief.business.bookingUrl || brief.business.mapsUrl;
}
