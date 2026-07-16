import { createDemo } from "@storefront-demo/core";
import { createNodeRuntime, describeRuntimeBoundary } from "@storefront-demo/runtime-node";
import { Command } from "commander";
import path from "node:path";

type Writable = {
  write(chunk: string): unknown;
};

export type CliIo = {
  stderr: Writable;
  stdout: Writable;
};

const version = "0.1.2";

export const helpText = `Usage: storefront-demo <command> [options]`;

function writeCreateFailure(result: {
  errorCode?: string;
  errorMessage?: string;
  errorStage?: string;
  errorSuggestion?: string;
  failureReportPath?: string;
  workDir?: string;
}, io: CliIo): void {
  if (!result.errorCode && !result.errorMessage) {
    return;
  }
  io.stderr.write("Generation failed\n");
  if (result.errorCode) {
    io.stderr.write(`Code: ${result.errorCode}\n`);
  }
  if (result.errorStage) {
    io.stderr.write(`Stage: ${result.errorStage}\n`);
  }
  if (result.errorMessage) {
    io.stderr.write(`Reason: ${result.errorMessage}\n`);
  }
  if (result.errorSuggestion) {
    io.stderr.write(`Suggested action: ${result.errorSuggestion}\n`);
  }
  if (result.failureReportPath) {
    io.stderr.write(`Failure report: ${result.failureReportPath}\n`);
  }
  if (result.workDir) {
    io.stderr.write(`Failed workdir: ${result.workDir}\n`);
  }
}

export async function runCli(argv: readonly string[], io: CliIo): Promise<number> {
  const program = new Command();
  let exitCode = 0;

  program
    .name("storefront-demo")
    .version(version)
    .exitOverride((error) => {
      throw error;
    })
    .configureOutput({
      writeErr: (value) => io.stderr.write(value),
      writeOut: (value) => io.stdout.write(value),
    });

  program
    .command("doctor")
    .description("Check local tooling and project configuration")
    .action(async () => {
      const invocationCwd = process.env.INIT_CWD || process.cwd();
      const runtime = createNodeRuntime({ cwd: invocationCwd });
      const checks = await runtime.doctor();
      io.stdout.write("storefront-demo doctor\n");
      io.stdout.write(`${describeRuntimeBoundary()}\n`);
      for (const check of checks) {
        const requirement = check.required ? "required" : "optional";
        io.stdout.write(`${check.status.toUpperCase()} ${check.id} (${requirement}) - ${check.detail}\n`);
      }
      exitCode = checks.some((check) => check.required && check.status === "failed") ? 6 : 0;
    });

  program
    .command("create")
    .argument("<inputDir>")
    .option("--output <dir>")
    .option("--template <id>", "Template id", "salon-next")
    .option("--output-root <dir>", "Output root", "./outputs")
    .option("--skip-codex")
    .option("--skip-install")
    .option("--skip-build")
    .option("--dry-run")
    .option("--force")
    .option("--fix-with-codex")
    .option("--json")
    .description("Generate a storefront demo project")
    .action(async (inputDir: string, options: Record<string, string | boolean | undefined>) => {
      const invocationCwd = process.env.INIT_CWD || process.cwd();
      const runtime = createNodeRuntime({
        cwd: invocationCwd,
        jsonEvents: Boolean(options.json),
        stderr: io.stderr,
        stdout: io.stdout,
      });
      const outputDir =
        typeof options.output === "string" ? path.resolve(invocationCwd, options.output) : undefined;
      const outputRoot =
        typeof options.outputRoot === "string"
          ? path.resolve(invocationCwd, options.outputRoot)
          : path.resolve(invocationCwd, "./outputs");
      const result = await createDemo(runtime, {
        dryRun: Boolean(options.dryRun),
        fixWithCodex: Boolean(options.fixWithCodex),
        force: Boolean(options.force),
        inputDir,
        outputRoot,
        skipBuild: Boolean(options.skipBuild),
        skipCodex: Boolean(options.skipCodex),
        skipInstall: Boolean(options.skipInstall),
        templateId: typeof options.template === "string" ? options.template : "salon-next",
        ...(outputDir ? { outputDir } : {}),
      });
      if (!options.json) {
        io.stdout.write(`Status: ${result.status}\n`);
        if (result.projectDir) {
          io.stdout.write(`Project: ${result.projectDir}\n`);
        }
        if (result.qaReportPath) {
          io.stdout.write(`QA: ${result.qaReportPath}\n`);
        }
        if (result.status === "failed") {
          writeCreateFailure(result, io);
        }
      }
      const failureExitCodes = {
        CLI_USAGE_ERROR: 2,
        INPUT_INVALID: 2,
        PATH_OUTSIDE_ALLOWED_ROOT: 3,
        OUTPUT_CONFLICT: 3,
        TEMPLATE_INVALID: 4,
        IMAGE_PROCESSING_FAILED: 4,
        CODEX_UNAVAILABLE: 5,
        CODEX_CHANGE_SCOPE_VIOLATION: 5,
        PROCESS_FAILED: 6,
        QA_FAILED: 6,
        UNKNOWN: 6,
      } as const;
      exitCode =
        result.status === "failed" ? failureExitCodes[result.errorCode ?? "UNKNOWN"] : 0;
    });

  program
    .command("review")
    .argument("<projectDir>")
    .option("--build")
    .option("--fix-with-codex")
    .option("--visual")
    .option("--json")
    .description("Review a generated storefront demo")
    .action(async (projectDir: string, options: Record<string, boolean | undefined>) => {
      const invocationCwd = process.env.INIT_CWD || process.cwd();
      const runtime = createNodeRuntime({
        cwd: invocationCwd,
        jsonEvents: Boolean(options.json),
        stderr: io.stderr,
        stdout: io.stdout,
      });
      const report = await runtime.reviewProject(
        projectDir,
        Boolean(options.build) || Boolean(options.fixWithCodex) || Boolean(options.visual),
        Boolean(options.fixWithCodex),
        Boolean(options.visual),
      );
      if (!options.json) {
        io.stdout.write(`Review: ${report.status}\n`);
        io.stdout.write(`Checks: ${report.checks.length}\n`);
      }
      exitCode = report.status === "failed" ? 6 : 0;
    });

  try {
    await program.parseAsync([...argv], { from: "user" });
    return exitCode;
  } catch (error) {
    const maybeExitCode = typeof error === "object" && error !== null && "exitCode" in error;
    if (maybeExitCode) {
      const commandError = error as { code?: string; exitCode: number };
      if (
        commandError.code === "commander.helpDisplayed" ||
        commandError.code === "commander.version"
      ) {
        return 0;
      }
      if (commandError.code?.startsWith("commander.")) {
        return 2;
      }
      return commandError.exitCode;
    }
    io.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
}
