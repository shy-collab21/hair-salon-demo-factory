import type { BriefV1, NormalizedBriefV1 } from "@storefront-demo/contracts";

import { createSafeSlug } from "./createSlug.js";
import { resolvePrimaryCta } from "./resolvePrimaryCta.js";

export function normalizeBrief(brief: BriefV1, inputDir: string, inputHash: string): NormalizedBriefV1 {
  const businessType = brief.business.type.toLowerCase();
  const providedIntroSectionBody = brief.copy.introSection.body.filter(Boolean);
  const serviceSummary = brief.services.slice(0, 3).join(", ");
  const intro =
    brief.copy.intro ||
    `A ${brief.business.cityLabel} for ${brief.services.join(", ")} appointments.`;
  const wordsDescription =
    brief.copy.words.description ||
    `A focused concept preview for ${brief.business.cityLabel}, pairing real imagery with a clear sense of the salon experience. Use the verified listing to check directions, current place details, and the best route before you visit.`;
  const introSectionBody =
    providedIntroSectionBody.length > 0
      ? providedIntroSectionBody
      : [
          `Explore a considered ${businessType} experience shaped around ${serviceSummary} and a calm path to enquiry.`,
          "This concept preview uses provided imagery and verified public information while avoiding unconfirmed prices, services, and opening times.",
        ];
  const visitNote =
    brief.copy.visitNote ||
    "Use the verified listing for directions, reviews, latest opening hours, and live place details.";

  return {
    schemaVersion: 1,
    business: brief.business,
    copy: {
      intro,
      introSection: {
        body: introSectionBody,
        eyebrow: brief.copy.introSection.eyebrow || "Consultation-led care",
      },
      visitNote,
      words: {
        description: wordsDescription,
        eyebrow: brief.copy.words.eyebrow || brief.business.cityLabel,
        heading: brief.copy.words.heading || brief.business.name,
      },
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
