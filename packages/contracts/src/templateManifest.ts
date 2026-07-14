import { z } from "zod";

const CommandSchema = z.tuple([z.string().min(1)]).rest(z.string());

export const TemplateManifestSchema = z.strictObject({
  id: z.string().min(1),
  version: z.string().min(1),
  briefSchemaVersions: z.array(z.literal(1)).min(1),
  siteDataSchemaVersion: z.literal(1),
  generatedFiles: z.array(z.string().min(1)).min(1),
  codexScopes: z.strictObject({
    tune: z.array(z.string().min(1)),
    repair: z.array(z.string().min(1)),
  }),
  commands: z.strictObject({
    install: CommandSchema,
    build: CommandSchema,
    lint: CommandSchema.optional(),
  }),
  residueScan: z
    .strictObject({
      terms: z.array(z.string().min(1)).default([]),
    })
    .default({ terms: [] }),
});

export type TemplateManifest = z.infer<typeof TemplateManifestSchema>;
