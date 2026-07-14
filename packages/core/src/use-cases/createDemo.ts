import type { GenerationEvent, GenerationStage } from "@storefront-demo/contracts";

import { createGenerationPlan } from "../domain/createGenerationPlan.js";
import { createSiteData } from "../domain/createSiteData.js";
import { normalizeBrief } from "../domain/normalizeBrief.js";
import { FactoryError } from "../errors/FactoryError.js";
import type { CreateDemoCommand, CreateDemoDeps, CreateDemoResult } from "../ports/index.js";

async function emit(
  deps: CreateDemoDeps,
  runId: string,
  stage: GenerationStage,
  status: GenerationEvent["status"],
  message: string,
): Promise<void> {
  await deps.events.emit({
    message,
    runId,
    stage,
    status,
    timestamp: deps.clock.nowIso(),
  });
}

export async function createDemo(
  deps: CreateDemoDeps,
  command: CreateDemoCommand,
): Promise<CreateDemoResult> {
  const runId = deps.ids.create();
  let activePlan:
    | ReturnType<typeof createGenerationPlan>
    | undefined;

  try {
    await emit(deps, runId, "validating", "started", "Reading and validating brief");
    const { brief, inputDir, inputHash } = await deps.briefReader.read(command.inputDir);
    const normalized = normalizeBrief(brief, inputDir, inputHash);
    await emit(deps, runId, "validating", "passed", "Brief is valid");

    await emit(deps, runId, "planning", "started", "Creating generation plan");
    const plan = createGenerationPlan({
      normalized,
      outputDir: command.outputDir,
      outputRoot: command.outputRoot,
      runId,
      templateId: command.templateId,
    });
    activePlan = plan;
    await emit(deps, runId, "planning", "passed", "Generation plan created");

    if (command.dryRun) {
      return {
        runId,
        status: "planned",
        workDir: plan.workDir,
      };
    }

    await emit(deps, runId, "preparing-workdir", "started", "Preparing staging workdir");
    await deps.projectWriter.prepare(plan, command.force);
    await emit(deps, runId, "preparing-workdir", "passed", "Staging workdir prepared");
    await deps.projectWriter.writePlan(plan, normalized);

    const template = await deps.templateRepository.load(command.templateId);
    await emit(deps, runId, "copying-template", "started", "Copying template");
    await deps.templateRepository.copyTemplate(template, plan);
    await emit(deps, runId, "copying-template", "passed", "Template copied");

    await emit(deps, runId, "processing-images", "started", "Processing images");
    const imageManifest = await deps.imageProcessor.process(normalized, plan);
    await emit(deps, runId, "processing-images", "passed", "Images processed");

    await emit(deps, runId, "generating-data", "started", "Generating site data");
    const siteData = createSiteData(normalized, imageManifest);
    await deps.projectWriter.writeGeneratedData({
      imageManifest,
      normalized,
      plan,
      siteData,
      template,
    });
    await emit(deps, runId, "generating-data", "passed", "Site data generated");

    if (command.skipCodex) {
      await emit(deps, runId, "running-codex", "skipped", "Codex skipped by command option");
    } else {
      await emit(deps, runId, "running-codex", "started", "Running Codex tune");
      await deps.codex.tune({ imageManifest, normalized, plan, siteData, template });
      await emit(deps, runId, "running-codex", "passed", "Codex tune completed");
    }

    if (command.skipInstall) {
      await emit(deps, runId, "installing", "skipped", "Install skipped by command option");
    } else {
      await emit(deps, runId, "installing", "started", "Installing generated project");
      const installResult = await deps.processRunner.run(
        template.commands.install,
        plan.workDir,
        `${plan.workDir}/generation/qa/install.log`,
      );
      if (installResult.exitCode !== 0) {
        throw new FactoryError({
          code: "PROCESS_FAILED",
          message: "Install command failed",
          stage: "installing",
        });
      }
      await emit(deps, runId, "installing", "passed", "Install completed");
    }

    if (command.skipBuild || command.skipInstall) {
      await emit(deps, runId, "building", "skipped", "Lint skipped");
    } else if (template.commands.lint) {
      await emit(deps, runId, "building", "progress", "Linting generated project");
      const lintResult = await deps.processRunner.run(
        template.commands.lint,
        plan.workDir,
        `${plan.workDir}/generation/qa/lint.log`,
      );
      if (lintResult.exitCode !== 0) {
        throw new FactoryError({
          code: "PROCESS_FAILED",
          message: "Lint command failed",
          stage: "building",
        });
      }
    } else {
      await emit(deps, runId, "building", "skipped", "No lint command declared by template");
    }

    if (command.skipBuild || command.skipInstall) {
      await emit(deps, runId, "building", "skipped", "Build skipped");
    } else {
      await emit(deps, runId, "building", "started", "Building generated project");
      const buildLog = `${plan.workDir}/generation/qa/build.log`;
      const buildResult = await deps.processRunner.run(template.commands.build, plan.workDir, buildLog);
      if (buildResult.exitCode !== 0) {
        if (command.fixWithCodex && deps.codex.repairBuild) {
          await deps.codex.repairBuild({ buildLog, plan, template });
          const secondResult = await deps.processRunner.run(
            template.commands.build,
            plan.workDir,
            `${plan.workDir}/generation/qa/build-after-repair.log`,
          );
          if (secondResult.exitCode !== 0) {
            throw new FactoryError({
              code: "PROCESS_FAILED",
              message: "Build failed after one repair attempt",
              stage: "building",
            });
          }
        } else {
          throw new FactoryError({
            code: "PROCESS_FAILED",
            message: "Build command failed",
            stage: "building",
          });
        }
      }
      await emit(deps, runId, "building", "passed", "Build completed");
    }

    await emit(deps, runId, "static-qa", "started", "Running static QA");
    const qaReport = await deps.qa.runStatic({ imageManifest, normalized, plan, siteData, template });
    const status = qaReport.status === "failed" ? "failed" : "ready";
    await emit(deps, runId, "static-qa", qaReport.status === "failed" ? "failed" : "passed", "Static QA completed");

    await emit(deps, runId, "finalizing", "started", "Finalizing output project");
    const result = await deps.projectWriter.finalize(plan, status);
    await emit(deps, runId, status === "failed" ? "failed" : "ready", "passed", "Generation finished");
    return result;
  } catch (error) {
    return deps.projectWriter.fail(
      activePlan ?? {
          inputDir: command.inputDir,
          outputDir: command.outputDir || "",
          runId,
          slug: "unknown",
          templateId: command.templateId,
          workDir: "",
        },
      error,
    );
  }
}
