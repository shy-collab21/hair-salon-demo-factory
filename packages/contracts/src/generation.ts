import { z } from "zod";

export const GenerationStageSchema = z.enum([
  "validating",
  "planning",
  "preparing-workdir",
  "copying-template",
  "processing-images",
  "generating-data",
  "running-codex",
  "installing",
  "building",
  "static-qa",
  "visual-qa",
  "finalizing",
  "ready",
  "failed",
]);

export const GenerationEventSchema = z.strictObject({
  runId: z.string(),
  stage: GenerationStageSchema,
  status: z.enum(["started", "progress", "passed", "warning", "failed", "skipped"]),
  timestamp: z.string(),
  message: z.string(),
  details: z.record(z.string(), z.unknown()).optional(),
});

export const ImageManifestSchema = z.record(
  z.string(),
  z.strictObject({
    bytes: z.number().int().nonnegative(),
    format: z.string().min(1),
    height: z.number().int().positive(),
    output: z.string().min(1),
    sha256: z.string().min(1),
    source: z.string().min(1),
    width: z.number().int().positive(),
  }),
);

export const GenerationPlanSchema = z.strictObject({
  inputDir: z.string().min(1),
  outputDir: z.string().min(1),
  runId: z.string().min(1),
  slug: z.string().min(1),
  templateId: z.string().min(1),
  workDir: z.string().min(1),
});

export const GenerationManifestSchema = z.strictObject({
  runId: z.string().min(1),
  status: z.enum(["planned", "ready", "ready-with-warnings", "failed"]),
  startedAt: z.string(),
  endedAt: z.string().optional(),
  toolVersion: z.string().min(1),
  template: z.strictObject({
    id: z.string(),
    version: z.string(),
    contentHash: z.string().optional(),
  }),
  resources: z
    .strictObject({
      source: z.enum(["configured", "package-assets", "cwd-fallback"]),
    })
    .optional(),
  inputHash: z.string().optional(),
  outputDir: z.string().optional(),
  projectHash: z.string().optional(),
  fileHashes: z.record(z.string(), z.string()).optional(),
  qaStatus: z.enum(["passed", "warning", "failed", "skipped"]).optional(),
  environment: z
    .strictObject({
      node: z.string(),
      platform: z.string(),
      pnpm: z.string().optional(),
    })
    .optional(),
  stages: z.array(GenerationEventSchema),
  error: z
    .strictObject({
      code: z.string(),
      message: z.string(),
      stage: z.string().optional(),
      suggestion: z.string().optional(),
    })
    .optional(),
});

export type GenerationEvent = z.infer<typeof GenerationEventSchema>;
export type GenerationManifest = z.infer<typeof GenerationManifestSchema>;
export type GenerationPlan = z.infer<typeof GenerationPlanSchema>;
export type GenerationStage = z.infer<typeof GenerationStageSchema>;
export type ImageManifest = z.infer<typeof ImageManifestSchema>;
