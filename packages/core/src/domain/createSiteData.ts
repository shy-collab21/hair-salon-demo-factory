import type { ImageManifest, NormalizedBriefV1, SiteDataV1 } from "@storefront-demo/contracts";

function imageAsset(
  imageManifest: ImageManifest,
  role: string,
  alt: string,
  objectPosition?: string,
): SiteDataV1["assets"]["hero"] {
  const image = imageManifest[role];
  if (!image) {
    throw new Error(`Missing processed image role: ${role}`);
  }

  return {
    alt,
    height: image.height,
    objectPosition,
    src: image.output,
    width: image.width,
  };
}

export function createSiteData(
  normalized: NormalizedBriefV1,
  imageManifest: ImageManifest,
): SiteDataV1 {
  const primaryHref = normalized.primaryCtaHref;
  const hero = imageAsset(
    imageManifest,
    "hero",
    `${normalized.business.name} salon hero image`,
    normalized.style.heroObjectPosition,
  );
  const feature = imageAsset(
    imageManifest,
    "feature",
    `${normalized.business.name} salon interior`,
    "center",
  );
  const logo = imageManifest.logo
    ? imageAsset(imageManifest, "logo", `${normalized.business.name} logo`, "center")
    : null;

  return {
    schemaVersion: 1,
    assets: {
      feature,
      hero,
      logo,
    },
    business: {
      bookingUrl: normalized.business.bookingUrl,
      cityLabel: normalized.business.cityLabel,
      mapsUrl: normalized.business.mapsUrl,
      name: normalized.business.name,
      primaryAction: normalized.business.primaryAction,
      type: normalized.business.type,
    },
    contact: {
      address: normalized.business.address,
      email: normalized.business.email,
      openingHours: normalized.business.openingHours,
      phone: normalized.business.phone,
    },
    copy: normalized.copy,
    metadata: {
      description: normalized.copy.intro,
      ogImage: hero.src,
      title: `${normalized.business.name} | ${normalized.business.cityLabel}`,
    },
    navigation: [
      { href: "#services", label: "Services" },
      { href: "#visit", label: "Visit" },
      { href: "#stories", label: "Stories" },
    ],
    services: normalized.services,
    storyTiles: normalized.images.stories.map((story, index) => ({
      href: index === 0 ? primaryHref : normalized.business.mapsUrl,
      image: imageAsset(
        imageManifest,
        `story-${String(index + 1).padStart(2, "0")}`,
        `${normalized.business.name}: ${story.title}`,
        "center",
      ),
      title: story.title,
    })),
    theme: {
      accentColor: normalized.style.accentColor,
      mood: normalized.style.mood,
    },
  };
}
