import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import type { GenerationPlan } from "@storefront-demo/contracts";

import { __runtimeNodeTestInternals } from "../src/createNodeRuntime.js";
import { pathExists } from "../src/utils.js";

function createPlan(root: string, runId: string): GenerationPlan {
  return {
    inputDir: path.join(root, "input"),
    outputDir: path.join(root, "outputs", "demo"),
    runId,
    slug: "demo",
    templateId: "salon-next",
    workDir: path.join(root, "outputs", ".staging", `demo-${runId}`),
  };
}

describe("output lock", () => {
  it("prevents concurrent generations for the same output and releases cleanly", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "storefront-lock-"));
    try {
      const first = await __runtimeNodeTestInternals.acquireOutputLock(createPlan(root, "run-a"));

      await expect(__runtimeNodeTestInternals.acquireOutputLock(createPlan(root, "run-b"))).rejects.toThrow(
        /Another generation/u,
      );
      expect(await pathExists(first.path)).toBe(true);

      await first.release();
      expect(await pathExists(first.path)).toBe(false);

      const second = await __runtimeNodeTestInternals.acquireOutputLock(createPlan(root, "run-c"));
      await second.release();
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });
});
