import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const packages = [
  "packages/contracts",
  "packages/core",
  "packages/runtime-node",
  "packages/cli",
];

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
}

async function assertExists(relativePath) {
  await access(path.join(root, relativePath));
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const rootPackage = await readJson("package.json");
assert(rootPackage.version === "0.1.0", "Root package version must be 0.1.0");
assert(rootPackage.scripts?.["storefront-demo"], "Root package must expose storefront-demo script");

for (const packageDir of packages) {
  const manifest = await readJson(`${packageDir}/package.json`);
  assert(manifest.version === rootPackage.version, `${manifest.name} version must match root version`);
  assert(manifest.type === "module", `${manifest.name} must be ESM`);
  assert(Array.isArray(manifest.files) && manifest.files.includes("dist"), `${manifest.name} must publish dist files`);
  assert(manifest.exports?.["."]?.import === "./dist/index.js", `${manifest.name} must export dist/index.js`);
  assert(manifest.exports?.["."]?.types, `${manifest.name} must export types`);
  await assertExists(`${packageDir}/dist/index.js`);
  await assertExists(`${packageDir}/dist/index.d.ts`);
}

const cliPackage = await readJson("packages/cli/package.json");
assert(cliPackage.bin?.["storefront-demo"] === "./dist/index.js", "CLI bin must be storefront-demo -> ./dist/index.js");
await assertExists("packages/cli/dist/index.js");

console.log("release metadata check passed");
