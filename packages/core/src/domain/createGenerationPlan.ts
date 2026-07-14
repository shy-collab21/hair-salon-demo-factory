import type { GenerationPlan, NormalizedBriefV1 } from "@storefront-demo/contracts";

export function createGenerationPlan(options: {
  normalized: NormalizedBriefV1;
  outputDir: string | undefined;
  outputRoot: string;
  runId: string;
  templateId: string;
}): GenerationPlan {
  const outputDir = options.outputDir || `${options.outputRoot}/${options.normalized.slug}-demo`;

  return {
    inputDir: options.normalized.inputDir,
    outputDir,
    runId: options.runId,
    slug: options.normalized.slug,
    templateId: options.templateId,
    workDir: `${options.outputRoot}/.staging/${options.normalized.slug}-${options.runId}`,
  };
}
