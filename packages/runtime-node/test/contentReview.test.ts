import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import type { NormalizedBriefV1, SiteDataV1, TemplateManifest } from "@storefront-demo/contracts";

import { __runtimeNodeTestInternals } from "../src/createNodeRuntime.js";
import { ensureDir } from "../src/utils.js";

const normalized: NormalizedBriefV1 = {
  schemaVersion: 1,
  business: {
    address: "",
    bookingUrl: "",
    cityLabel: "Chester salon",
    email: "",
    mapsUrl: "https://maps.example.com/demo",
    name: "Maps First Salon",
    openingHours: "",
    phone: "",
    primaryAction: "Open Maps",
    type: "Hair salon",
  },
  copy: {
    intro: "A concise salon demo.",
    introSection: {
      body: ["Plan a verified visit."],
      eyebrow: "Visit",
    },
    visitNote: "Use the verified listing.",
    words: {
      description: "A concise salon overview.",
      eyebrow: "Chester salon",
      heading: "Maps First Salon",
    },
  },
  images: {
    feature: "images/interior.jpg",
    hero: "images/hero.jpg",
    stories: [{ file: "images/detail.jpg", title: "Detail" }],
  },
  inputDir: "/input",
  inputHash: "input-hash",
  primaryCtaHref: "https://maps.example.com/demo",
  services: ["Cut", "Colour", "Style"],
  slug: "maps-first-salon",
  style: {
    accentColor: "#a33d4f",
    heroObjectPosition: "center 42%",
    mood: "calm",
  },
};

const siteData: SiteDataV1 = {
  schemaVersion: 1,
  assets: {
    feature: { alt: "feature", height: 100, src: "/feature.webp", width: 100 },
    hero: { alt: "hero", height: 100, src: "/hero.webp", width: 100 },
    logo: null,
  },
  business: {
    bookingUrl: "",
    cityLabel: "Chester salon",
    mapsUrl: "https://maps.example.com/demo",
    name: "Maps First Salon",
    primaryAction: "Open Maps",
    type: "Hair salon",
  },
  contact: {
    address: "",
    email: "",
    openingHours: "",
    phone: "",
  },
  copy: {
    intro: "A concise salon demo.",
    introSection: {
      body: ["Plan a verified visit."],
      eyebrow: "Visit",
    },
    visitNote: "Use the verified listing.",
    words: {
      description: "A concise salon overview.",
      eyebrow: "Chester salon",
      heading: "Maps First Salon",
    },
  },
  metadata: {
    description: "A concise salon demo.",
    ogImage: "/hero.webp",
    title: "Maps First Salon | Chester salon",
  },
  navigation: [],
  services: ["Cut", "Colour", "Style"],
  storyTiles: [
    {
      href: "https://maps.example.com/demo",
      image: { alt: "story", height: 100, src: "/story.webp", width: 100 },
      title: "Detail",
    },
  ],
  theme: {
    accentColor: "#a33d4f",
    mood: "calm",
  },
};

const template: TemplateManifest = {
  briefSchemaVersions: [1],
  codexScopes: {
    repair: ["app/data/siteData.generated.ts"],
    tune: ["app/data/siteData.generated.ts"],
  },
  commands: {
    build: ["pnpm", "build"],
    install: ["pnpm", "install"],
  },
  generatedFiles: ["app/data/siteData.generated.ts"],
  id: "salon-next",
  residueScan: {
    terms: ["The Stylist", "Maps First Salon"],
  },
  siteDataSchemaVersion: 1,
  version: "1.0.0",
};

describe("content review", () => {
  it("passes read-only content checks for maps fallback CTA and verified facts", async () => {
    const projectDir = await mkdtemp(path.join(tmpdir(), "storefront-content-review-"));
    try {
      await ensureDir(path.join(projectDir, "app"));
      await writeFile(path.join(projectDir, "app", "page.tsx"), "Maps First Salon content");

      const checks = await __runtimeNodeTestInternals.createContentReviewChecks({
        normalized,
        projectDir,
        siteData,
        template,
      });

      expect(checks.find((check) => check.id === "content-residue")?.status).toBe("passed");
      expect(checks.find((check) => check.id === "content-cta-naturalness")?.status).toBe("passed");
      expect(checks.find((check) => check.id === "content-unverified-facts")?.status).toBe("passed");
      expect(checks.find((check) => check.id === "content-review-mode")?.message).toContain("read-only");
    } finally {
      await rm(projectDir, { force: true, recursive: true });
    }
  });

  it("flags stale residue and invented unverified facts", async () => {
    const projectDir = await mkdtemp(path.join(tmpdir(), "storefront-content-review-"));
    try {
      await ensureDir(path.join(projectDir, "app"));
      await writeFile(path.join(projectDir, "app", "page.tsx"), "The Stylist old content");

      const checks = await __runtimeNodeTestInternals.createContentReviewChecks({
        normalized,
        projectDir,
        siteData: {
          ...siteData,
          contact: { ...siteData.contact, openingHours: "9am-5pm" },
        },
        template,
      });

      expect(checks.find((check) => check.id === "content-residue")?.status).toBe("failed");
      expect(checks.find((check) => check.id === "content-unverified-facts")?.status).toBe("failed");
    } finally {
      await rm(projectDir, { force: true, recursive: true });
    }
  });
});
