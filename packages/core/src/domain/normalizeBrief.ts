import type { BriefV1, NormalizedBriefV1 } from "@storefront-demo/contracts";

import { createSafeSlug } from "./createSlug.js";
import { resolvePrimaryCta } from "./resolvePrimaryCta.js";

export function normalizeBrief(brief: BriefV1, inputDir: string, inputHash: string): NormalizedBriefV1 {
  const intro =
    brief.copy.intro ||
    `A ${brief.business.cityLabel} for ${brief.services.join(", ")} appointments.`;
  const visitNote =
    brief.copy.visitNote ||
    "Use the verified listing for directions, reviews, latest opening hours, and live place details.";

  return {
    schemaVersion: 1,
    business: brief.business,
    copy: {
      intro,
      visitNote,
    },
    images: brief.images,
    inputDir,
    inputHash,
    primaryCtaHref: resolvePrimaryCta(brief),
    services: brief.services,
    slug: createSafeSlug(brief.business.name),
    style: {
      accentColor: brief.style.accentColor || "#a33d4f",
      heroObjectPosition: brief.style.heroObjectPosition || "center 42%",
      mood: brief.style.mood || "calm",
    },
  };
}
