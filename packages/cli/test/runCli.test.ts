import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runCli } from "../src/runCli.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function createIo() {
  const chunks = {
    stderr: "",
    stdout: "",
  };

  return {
    chunks,
    io: {
      stderr: {
        write(chunk: string): void {
          chunks.stderr += chunk;
        },
      },
      stdout: {
        write(chunk: string): void {
          chunks.stdout += chunk;
        },
      },
    },
  };
}

describe("runCli", () => {
  it("prints help", async () => {
    const { chunks, io } = createIo();

    const exitCode = await runCli(["--help"], io);

    expect(exitCode).toBe(0);
    expect(chunks.stdout).toContain("Usage: storefront-demo");
    expect(chunks.stdout).toContain("create [options] <inputDir>");
  });

  it("prints version", async () => {
    const { chunks, io } = createIo();

    const exitCode = await runCli(["--version"], io);

    expect(exitCode).toBe(0);
    expect(chunks.stdout).toBe("0.1.2\n");
  });

  it("maps unknown commands to usage errors", async () => {
    const { chunks, io } = createIo();

    const exitCode = await runCli(["unknown"], io);

    expect(exitCode).toBe(2);
    expect(chunks.stderr).toContain("unknown command");
  });

  it("prints actionable create failure details", async () => {
    const { chunks, io } = createIo();
    const previousInitCwd = process.env.INIT_CWD;
    process.env.INIT_CWD = repoRoot;

    try {
      const exitCode = await runCli(["create", "./fixtures/invalid/too-few-services", "--skip-install", "--skip-build", "--skip-codex"], io);

      expect(exitCode).toBe(2);
      expect(chunks.stderr).toContain("Generation failed");
      expect(chunks.stderr).toContain("Code: INPUT_INVALID");
      expect(chunks.stderr).toContain("Reason:");
    } finally {
      if (previousInitCwd) {
        process.env.INIT_CWD = previousInitCwd;
      } else {
        delete process.env.INIT_CWD;
      }
    }
  });

  it("prints JSONL events for dry runs", async () => {
    const { chunks, io } = createIo();
    const previousInitCwd = process.env.INIT_CWD;
    process.env.INIT_CWD = repoRoot;

    try {
      const exitCode = await runCli(["create", "./fixtures/valid/the-stylist", "--dry-run", "--json"], io);
      const events = chunks.stdout
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line) as { stage: string; status: string });

      expect(exitCode).toBe(0);
      expect(events.map((event) => `${event.stage}:${event.status}`)).toEqual([
        "validating:started",
        "validating:passed",
        "planning:started",
        "planning:passed",
      ]);
      expect(chunks.stderr).toBe("");
    } finally {
      if (previousInitCwd) {
        process.env.INIT_CWD = previousInitCwd;
      } else {
        delete process.env.INIT_CWD;
      }
    }
  });
});
