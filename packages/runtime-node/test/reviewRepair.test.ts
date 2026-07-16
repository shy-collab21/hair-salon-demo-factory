import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import type { ImageManifest, NormalizedBriefV1, SiteDataV1, TemplateManifest } from "@storefront-demo/contracts";

import { createNodeRuntime } from "../src/createNodeRuntime.js";
import { ensureDir, pathExists, writeJson } from "../src/utils.js";

const normalized: NormalizedBriefV1 = {
  schemaVersion: 1,
  business: {
    address: "",
    bookingUrl: "",
    cityLabel: "Chester salon",
    email: "",
    mapsUrl: "https://maps.example.com/repair",
    name: "Repair Salon",
    openingHours: "",
    phone: "",
    primaryAction: "Open Maps",
    type: "Hair salon",
  },
  copy: {
    intro: "A repair fixture salon.",
    introSection: {
      body: ["Plan a verified visit."],
      eyebrow: "Visit",
    },
    visitNote: "Use the verified listing.",
    words: {
      description: "A repair fixture overview.",
      eyebrow: "Chester salon",
      heading: "Repair Salon",
    },
  },
  images: {
    feature: "images/interior.jpg",
    hero: "images/hero.jpg",
    stories: [{ file: "images/detail.jpg", title: "Detail" }],
  },
  inputDir: "/input",
  inputHash: "input-hash",
  primaryCtaHref: "https://maps.example.com/repair",
  services: ["Cut", "Colour", "Style"],
  slug: "repair-salon",
  style: {
    accentColor: "#a33d4f",
    heroObjectPosition: "center 42%",
    mood: "calm",
  },
};

const imageManifest: ImageManifest = {
  feature: { bytes: 1, format: "webp", height: 100, output: "/store-interior.webp", sha256: "b", source: "feature", width: 100 },
  hero: { bytes: 1, format: "webp", height: 100, output: "/store-hero.webp", sha256: "a", source: "hero", width: 100 },
  "story-01": { bytes: 1, format: "webp", height: 100, output: "/store-story-01.webp", sha256: "c", source: "story", width: 100 },
};

const siteData: SiteDataV1 = {
  schemaVersion: 1,
  assets: {
    feature: { alt: "feature", height: 100, src: "/store-interior.webp", width: 100 },
    hero: { alt: "hero", height: 100, src: "/store-hero.webp", width: 100 },
    logo: null,
  },
  business: {
    bookingUrl: "",
    cityLabel: normalized.business.cityLabel,
    mapsUrl: normalized.business.mapsUrl,
    name: normalized.business.name,
    primaryAction: normalized.business.primaryAction,
    type: normalized.business.type,
  },
  contact: {
    address: "",
    email: "",
    openingHours: "",
    phone: "",
  },
  copy: normalized.copy,
  metadata: {
    description: normalized.copy.intro,
    ogImage: "/store-hero.webp",
    title: "Repair Salon | Chester salon",
  },
  navigation: [],
  services: normalized.services,
  storyTiles: [
    {
      href: normalized.primaryCtaHref,
      image: { alt: "story", height: 100, src: "/store-story-01.webp", width: 100 },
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
    repair: ["fixed.txt"],
    tune: ["app/data/siteData.generated.ts"],
  },
  commands: {
    build: ["node", "build-on-marker.mjs"],
    install: ["node", "-e", ""],
  },
  generatedFiles: ["app/data/siteData.generated.ts"],
  id: "salon-next",
  residueScan: { terms: ["The Stylist"] },
  siteDataSchemaVersion: 1,
  version: "1.0.0",
};

async function createReviewFixture(root: string): Promise<string> {
  const templateDir = path.join(root, "templates", "salon-next");
  const projectDir = path.join(root, "outputs", "repair-demo");
  await ensureDir(templateDir);
  await ensureDir(path.join(projectDir, "generation", "qa"));
  await ensureDir(path.join(projectDir, "generation", "reviews"));
  await ensureDir(path.join(projectDir, "app", "components"));
  await ensureDir(path.join(projectDir, "public"));

  await writeJson(path.join(templateDir, "template.manifest.json"), template);
  await writeJson(path.join(projectDir, "generation", "brief.normalized.json"), normalized);
  await writeJson(path.join(projectDir, "generation", "image-manifest.json"), imageManifest);
  await writeJson(path.join(projectDir, "generation", "site-data.json"), siteData);
  await writeJson(path.join(projectDir, "generation", "generation-plan.json"), {
    inputDir: normalized.inputDir,
    outputDir: projectDir,
    runId: "review-run",
    slug: normalized.slug,
    templateId: template.id,
    workDir: projectDir,
  });
  await writeJson(path.join(projectDir, "generation", "manifest.json"), {
    runId: "review-run",
    startedAt: "2026-07-13T00:00:00.000Z",
    status: "ready",
    stages: [],
    template: { id: template.id, version: template.version },
    toolVersion: "0.1.0",
  });
  await writeJson(path.join(projectDir, "package.json"), { name: "repair-demo", type: "module" });
  await writeFile(
    path.join(projectDir, "build-on-marker.mjs"),
    "import { existsSync } from 'node:fs'; if (!existsSync('fixed.txt')) process.exit(1);",
  );
  await writeFile(
    path.join(projectDir, "app", "components", "ExternalLink.tsx"),
    '<a target="_blank" rel="noopener noreferrer">Link</a>',
  );
  await writeFile(path.join(projectDir, "app", "page.tsx"), "Repair Salon page");
  await writeFile(path.join(projectDir, "public", "store-hero.webp"), "hero");
  await writeFile(path.join(projectDir, "public", "store-interior.webp"), "feature");
  await writeFile(path.join(projectDir, "public", "store-story-01.webp"), "story");

  return projectDir;
}

describe("review build repair", () => {
  it("does not repair build failures unless fixWithCodex is explicit", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "storefront-review-repair-"));
    try {
      const projectDir = await createReviewFixture(root);
      const repairBuild = vi.fn(async () => {
        await writeFile(path.join(projectDir, "fixed.txt"), "fixed");
      });
      const runtime = createNodeRuntime({ codexOverride: { repairBuild }, cwd: root });

      const report = await runtime.reviewProject(projectDir, true, false);

      expect(report.status).toBe("failed");
      expect(repairBuild).not.toHaveBeenCalled();
      expect(await pathExists(path.join(projectDir, "fixed.txt"))).toBe(false);
      expect(report.checks.some((check) => check.id === "review-build")).toBe(true);
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("repairs once, reruns build, and then reruns QA", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "storefront-review-repair-"));
    try {
      const projectDir = await createReviewFixture(root);
      const repairBuild = vi.fn(async () => {
        await writeFile(path.join(projectDir, "fixed.txt"), "fixed");
      });
      const runtime = createNodeRuntime({ codexOverride: { repairBuild }, cwd: root });

      const report = await runtime.reviewProject(projectDir, true, true);

      expect(report.status).toBe("passed");
      expect(repairBuild).toHaveBeenCalledOnce();
      expect(await readFile(path.join(projectDir, "fixed.txt"), "utf8")).toBe("fixed");
      expect(report.checks.some((check) => check.id === "site-data-schema" && check.status === "passed")).toBe(true);
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("attempts repair only once and reports failure when the second build still fails", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "storefront-review-repair-"));
    try {
      const projectDir = await createReviewFixture(root);
      const repairBuild = vi.fn(async () => undefined);
      const runtime = createNodeRuntime({ codexOverride: { repairBuild }, cwd: root });

      const report = await runtime.reviewProject(projectDir, true, true);

      expect(report.status).toBe("failed");
      expect(repairBuild).toHaveBeenCalledOnce();
      expect(report.checks.some((check) => check.id === "review-build-repair")).toBe(true);
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });
});
