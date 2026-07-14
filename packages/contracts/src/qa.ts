import { z } from "zod";

export const QaCheckStatusSchema = z.enum(["passed", "warning", "failed", "skipped"]);

export const QaCheckSchema = z.strictObject({
  id: z.string().min(1),
  message: z.string().min(1),
  status: QaCheckStatusSchema,
});

export const QaReportSchema = z.strictObject({
  checks: z.array(QaCheckSchema),
  generatedAt: z.string(),
  projectDir: z.string().min(1),
  status: QaCheckStatusSchema,
});

export const VisualQaViewportSchema = z.strictObject({
  consoleErrors: z.array(z.string()),
  firstViewportScreenshot: z.string(),
  fullPageScreenshot: z.string(),
  horizontalOverflow: z.boolean(),
  missingImages: z.array(z.string()),
  name: z.enum(["desktop", "mobile"]),
  pageErrors: z.array(z.string()),
  primaryCtaClickable: z.boolean(),
  requestFailures: z.array(z.string()),
  viewport: z.strictObject({
    height: z.number().int().positive(),
    width: z.number().int().positive(),
  }),
});

export const VisualQaReportSchema = z.strictObject({
  checks: z.array(QaCheckSchema),
  generatedAt: z.string(),
  projectDir: z.string().min(1),
  status: QaCheckStatusSchema,
  url: z.string().url(),
  viewports: z.array(VisualQaViewportSchema),
});

export type QaCheck = z.infer<typeof QaCheckSchema>;
export type QaReport = z.infer<typeof QaReportSchema>;
export type VisualQaReport = z.infer<typeof VisualQaReportSchema>;
