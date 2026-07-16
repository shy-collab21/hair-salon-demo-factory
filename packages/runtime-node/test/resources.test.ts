import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createNodeRuntime } from "../src/createNodeRuntime.js";
import { ensureDir, writeJson } from "../src/utils.js";

const templateManifest = {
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
  residueScan: { terms: [] },
  siteDataSchemaVersion: 1,
  version: "1.0.0",
};

async function writeAssetFixture(root: string, marker: string): Promise<void> {
  const templateRoot = path.join(root, "templates", "salon-next");
  await ensureDir(path.join(templateRoot, "app"));
  await writeJson(path.join(templateRoot, "template.manifest.json"), templateManifest);
  await writeFile(path.join(templateRoot, "app", "page.tsx"), marker);
  await ensureDir(path.join(root, "prompts"));
  for (const promptName of [
    "fix-visual-issues.md",
    "repair-build.md",
    "review-content.md",
    "tune-demo.md",
  ]) {
    await writeFile(path.join(root, "prompts", promptName), `${promptName}\n`);
  }
}

describe("runtime resources", () => {
  it("uses configured package assets instead of templates in the invocation cwd", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "storefront-resources-"));
    try {
      const assetRoot = path.join(root, "package-assets");
      const cwd = path.join(root, "merchant-workdir");
      await writeAssetFixture(assetRoot, "package asset template");
      await writeAssetFixture(cwd, "cwd template");

      const runtime = createNodeRuntime({ assetRoot, cwd });
      const template = await runtime.templateRepository.load("salon-next");
      const workDir = path.join(cwd, "outputs", ".staging", "demo-run123");
      await mkdir(workDir, { recursive: true });

      await runtime.templateRepository.copyTemplate(template, {
        inputDir: path.join(cwd, "input"),
        outputDir: path.join(cwd, "outputs", "demo"),
        runId: "run123",
        slug: "demo",
        templateId: "salon-next",
        workDir,
      });

      await expect(readFile(path.join(workDir, "app", "page.tsx"), "utf8")).resolves.toBe("package asset template");
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("reports missing installed template resources through doctor", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "storefront-missing-resources-"));
    try {
      const runtime = createNodeRuntime({
        assetRoot: path.join(root, "missing-assets"),
        cwd: root,
      });

      const checks = await runtime.doctor();

      expect(checks).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: "resources:templates",
            status: "failed",
          }),
          expect.objectContaining({
            id: "template:salon-next",
            status: "failed",
          }),
        ]),
      );
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });
});
