import { chmod, mkdir, symlink, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = dirname(fileURLToPath(import.meta.url));
const binPath = join(currentDir, "..", "dist", "index.js");
const binDir = join(currentDir, "..", "node_modules", ".bin");
const shimPath = join(binDir, "storefront-demo");

await chmod(binPath, 0o755);
await mkdir(binDir, { recursive: true });
await rm(shimPath, { force: true });

try {
  await symlink("../../dist/index.js", shimPath);
} catch (error) {
  if (!(error instanceof Error)) {
    throw error;
  }

  await writeFile(shimPath, "#!/usr/bin/env sh\nnode \"$(dirname \"$0\")/../../dist/index.js\" \"$@\"\n");
}

await chmod(shimPath, 0o755);
