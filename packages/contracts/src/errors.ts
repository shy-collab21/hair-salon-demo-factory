import { z } from "zod";

export const FactoryErrorCodeSchema = z.enum([
  "CLI_USAGE_ERROR",
  "INPUT_INVALID",
  "PATH_OUTSIDE_ALLOWED_ROOT",
  "OUTPUT_CONFLICT",
  "TEMPLATE_INVALID",
  "IMAGE_PROCESSING_FAILED",
  "CODEX_UNAVAILABLE",
  "CODEX_CHANGE_SCOPE_VIOLATION",
  "PROCESS_FAILED",
  "QA_FAILED",
  "UNKNOWN",
]);

export const SerializableFactoryErrorSchema = z.strictObject({
  code: FactoryErrorCodeSchema,
  message: z.string(),
  stage: z.string().optional(),
  suggestion: z.string().optional(),
});

export type FactoryErrorCode = z.infer<typeof FactoryErrorCodeSchema>;
export type SerializableFactoryError = z.infer<typeof SerializableFactoryErrorSchema>;
