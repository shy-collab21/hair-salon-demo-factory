import { describe, expect, it, vi } from "vitest";

import type { BriefV1, GenerationPlan, ImageManifest, TemplateManifest } from "@storefront-demo/contracts";

import { createDemo } from "../src/use-cases/createDemo.js";
import type { CreateDemoDeps } from "../src/ports/index.js";

const brief: BriefV1 = {
  schemaVersion: 1,
  business: {
    address: "",
    bookingUrl: "",
    cityLabel: "Chester",
    email: "",
    mapsUrl: "https://maps.example.com/salon",
    name: "Test Salon",
    openingHours: "",
    phone: "",
    primaryAction: "Book",
    type: "Salon",
  },
  copy: {
    intro: "Intro",
    introSection: {
      body: ["Intro section"],
      eyebrow: "Care",
    },
    visitNote: "Visit",
    words: {
      description: "Words",
      eyebrow: "Chester",
      heading: "Test Salon",
    },
  },
  images: {
    feature: "images/interior.jpg",
    hero: "images/hero.jpg",
    stories: [{ file: "images/detail.jpg", title: "Detail" }],
  },
  services: ["Cut", "Colour", "Style"],
  style: {
    accentColor: "#a33d4f",
    heroObjectPosition: "center 42%",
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
    lint: ["pnpm", "lint"],
  },
  generatedFiles: ["app/data/siteData.generated.ts"],
  id: "salon-next",
  residueScan: { terms: [] },
  siteDataSchemaVersion: 1,
  version: "1.0.0",
};

const imageManifest: ImageManifest = {
  feature: { bytes: 1, format: "webp", height: 100, output: "/store-interior.webp", sha256: "b", source: "feature", width: 100 },
  hero: { bytes: 1, format: "webp", height: 100, output: "/store-hero.webp", sha256: "a", source: "hero", width: 100 },
  "story-01": { bytes: 1, format: "webp", height: 100, output: "/store-story-01.webp", sha256: "c", source: "story", width: 100 },
};

function createDeps(overrides: Partial<CreateDemoDeps> = {}): CreateDemoDeps {
  return {
    briefReader: {
      read: vi.fn(async () => ({ brief, inputDir: "/input/test-salon", inputHash: "input-hash" })),
    },
    clock: {
      nowIso: () => "2026-07-13T00:00:00.000Z",
    },
    codex: {
      tune: vi.fn(async () => undefined),
    },
    events: {
      emit: vi.fn(async () => undefined),
    },
    ids: {
      create: () => "run123",
    },
    imageProcessor: {
      process: vi.fn(async () => imageManifest),
    },
    processRunner: {
      run: vi.fn(async () => ({ exitCode: 0 })),
    },
    projectWriter: {
      fail: vi.fn(async (plan: GenerationPlan) => ({ runId: plan.runId, status: "failed", workDir: plan.workDir })),
      finalize: vi.fn(async (plan: GenerationPlan) => ({ projectDir: plan.outputDir, runId: plan.runId, status: "ready" })),
      prepare: vi.fn(async () => undefined),
      writeGeneratedData: vi.fn(async () => undefined),
      writePlan: vi.fn(async () => undefined),
    },
    qa: {
      runStatic: vi.fn(async ({ plan }) => ({
        checks: [],
        generatedAt: "2026-07-13T00:00:00.000Z",
        projectDir: plan.workDir,
        status: "passed",
      })),
    },
    templateRepository: {
      copyTemplate: vi.fn(async () => undefined),
      load: vi.fn(async () => template),
    },
    ...overrides,
  };
}

describe("createDemo", () => {
  it("does not call writing ports during dry-run", async () => {
    const deps = createDeps();

    const result = await createDemo(deps, {
      dryRun: true,
      fixWithCodex: false,
      force: false,
      inputDir: "/input/test-salon",
      outputRoot: "/output",
      skipBuild: true,
      skipCodex: true,
      skipInstall: true,
      templateId: "salon-next",
    });

    expect(result.status).toBe("planned");
    expect(deps.projectWriter.writePlan).not.toHaveBeenCalled();
    expect(deps.projectWriter.prepare).not.toHaveBeenCalled();
    expect(deps.templateRepository.load).not.toHaveBeenCalled();
  });

  it("passes the active plan to fail when preparation fails", async () => {
    const deps = createDeps({
      projectWriter: {
        ...createDeps().projectWriter,
        fail: vi.fn(async (plan: GenerationPlan) => ({ runId: plan.runId, status: "failed", workDir: plan.workDir })),
        prepare: vi.fn(async () => {
          throw new Error("prepare failed");
        }),
      },
    });

    const result = await createDemo(deps, {
      dryRun: false,
      fixWithCodex: false,
      force: false,
      inputDir: "/input/test-salon",
      outputRoot: "/output",
      skipBuild: true,
      skipCodex: true,
      skipInstall: true,
      templateId: "salon-next",
    });

    expect(result.workDir).toBe("/output/.staging/test-salon-run123");
    expect(deps.projectWriter.fail).toHaveBeenCalledWith(
      expect.objectContaining({ slug: "test-salon", workDir: "/output/.staging/test-salon-run123" }),
      expect.any(Error),
    );
  });
});
