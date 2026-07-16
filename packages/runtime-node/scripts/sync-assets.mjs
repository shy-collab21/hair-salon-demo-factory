import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(packageDir, "../..");
const assetRoot = path.join(packageDir, "dist", "assets");

const skippedSegments = new Set([
  ".git",
  ".next",
  "__MACOSX",
  "build",
  "node_modules",
  "out",
  "outputs",
]);

function shouldCopy(source) {
  const relative = path.relative(repoRoot, source).split(path.sep);
  if (relative.some((segment) => skippedSegments.has(segment))) {
    return false;
  }
  return !source.endsWith(".DS_Store") && !source.endsWith("next-env.d.ts");
}

await rm(assetRoot, { force: true, recursive: true });
await mkdir(assetRoot, { recursive: true });

await cp(path.join(repoRoot, "templates"), path.join(assetRoot, "templates"), {
  filter: shouldCopy,
  recursive: true,
});

await cp(path.join(repoRoot, "prompts"), path.join(assetRoot, "prompts"), {
  filter: shouldCopy,
  recursive: true,
});
