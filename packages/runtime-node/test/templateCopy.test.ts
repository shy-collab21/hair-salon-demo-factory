import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createNodeRuntime } from "../src/createNodeRuntime.js";
import { pathExists } from "../src/utils.js";

describe("template copying", () => {
  it("excludes local system artifacts", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "storefront-template-copy-"));
    const templateRoot = path.join(cwd, "templates", "salon-next");
    const outputDir = path.join(cwd, "outputs", ".staging", "demo-run123");

    await mkdir(path.join(templateRoot, "app"), { recursive: true });
    await mkdir(path.join(templateRoot, "__MACOSX"), { recursive: true });
    await writeFile(path.join(templateRoot, "template.manifest.json"), JSON.stringify({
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
    }, null, 2));
    await writeFile(path.join(templateRoot, ".DS_Store"), "finder");
    await writeFile(path.join(templateRoot, "__MACOSX", "data"), "metadata");
    await writeFile(path.join(templateRoot, "app", "page.tsx"), "export default function Page() { return null; }\n");

    const runtime = createNodeRuntime({ cwd });
    const template = await runtime.templateRepository.load("salon-next");
    await runtime.templateRepository.copyTemplate(template, {
      inputDir: path.join(cwd, "input"),
      outputDir: path.join(cwd, "outputs", "demo"),
      runId: "run123",
      slug: "demo",
      templateId: "salon-next",
      workDir: outputDir,
    });

    expect(await pathExists(path.join(outputDir, ".DS_Store"))).toBe(false);
    expect(await pathExists(path.join(outputDir, "__MACOSX", "data"))).toBe(false);
    expect(await readFile(path.join(outputDir, "app", "page.tsx"), "utf8")).toContain("Page");
  });
});
