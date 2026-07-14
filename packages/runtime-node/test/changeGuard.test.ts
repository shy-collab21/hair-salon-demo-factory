import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { __runtimeNodeTestInternals } from "../src/createNodeRuntime.js";
import { ensureDir, pathExists } from "../src/utils.js";

describe("Codex change guard", () => {
  it("restores unauthorized additions, modifications, and deletions", async () => {
    const projectDir = await mkdtemp(path.join(tmpdir(), "storefront-guard-"));
    try {
      await ensureDir(path.join(projectDir, "app", "data"));
      await ensureDir(path.join(projectDir, "app", "components"));
      await writeFile(path.join(projectDir, "app", "data", "siteData.generated.ts"), "allowed-before");
      await writeFile(path.join(projectDir, "package.json"), "{\"name\":\"demo\"}");
      await writeFile(path.join(projectDir, "app", "components", "Hero.tsx"), "hero-before");

      const before = await __runtimeNodeTestInternals.snapshotProject(projectDir);

      await writeFile(path.join(projectDir, "app", "data", "siteData.generated.ts"), "allowed-after");
      await writeFile(path.join(projectDir, "package.json"), "{\"name\":\"hacked\"}");
      await rm(path.join(projectDir, "app", "components", "Hero.tsx"));
      await writeFile(path.join(projectDir, "evil.txt"), "new");

      const diff = await __runtimeNodeTestInternals.restoreOutOfScope(projectDir, before, [
        "app/data/siteData.generated.ts",
      ]);

      expect(diff.filter((entry) => !entry.allowed).map((entry) => entry.path)).toEqual([
        "app/components/Hero.tsx",
        "evil.txt",
        "package.json",
      ]);
      await expect(readFile(path.join(projectDir, "app", "data", "siteData.generated.ts"), "utf8")).resolves.toBe(
        "allowed-after",
      );
      await expect(readFile(path.join(projectDir, "package.json"), "utf8")).resolves.toBe("{\"name\":\"demo\"}");
      await expect(readFile(path.join(projectDir, "app", "components", "Hero.tsx"), "utf8")).resolves.toBe(
        "hero-before",
      );
      expect(await pathExists(path.join(projectDir, "evil.txt"))).toBe(false);
    } finally {
      await rm(projectDir, { force: true, recursive: true });
    }
  });
});
