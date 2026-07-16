import { z } from "zod";

const EmptyableHttpUrlSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || /^https?:\/\//u.test(value), {
    message: "Expected an empty string or an http/https URL",
  });

const RelativeImagePathSchema = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !value.startsWith("/") && !/^[A-Za-z]:[\\/]/u.test(value), {
    message: "Image paths must be relative to the input directory",
  })
  .refine((value) => !value.split(/[\\/]/u).includes(".."), {
    message: "Image paths must not escape the input directory",
  });

const BusinessV1Schema = z.strictObject({
  name: z.string().trim().min(1),
  type: z.string().trim().min(1),
  cityLabel: z.string().trim().min(1),
  primaryAction: z.string().trim().min(1),
  mapsUrl: z.string().trim().url().refine((value) => /^https?:\/\//u.test(value), {
    message: "mapsUrl must use http or https",
  }),
  bookingUrl: EmptyableHttpUrlSchema.default(""),
  phone: z.string().trim().default(""),
  email: z.string().trim().default(""),
  address: z.string().trim().default(""),
  openingHours: z.string().trim().default(""),
});

const ImageBriefV1Schema = z.strictObject({
  logo: RelativeImagePathSchema.optional(),
  hero: RelativeImagePathSchema,
  feature: RelativeImagePathSchema,
  stories: z
    .array(
      z.strictObject({
        title: z.string().trim().min(1),
        file: RelativeImagePathSchema,
      }),
    )
    .min(1),
});

const StyleV1Schema = z.strictObject({
  accentColor: z.string().trim().default(""),
  mood: z.string().trim().default("calm"),
  heroObjectPosition: z
    .string()
    .trim()
    .regex(/^(left|center|right|\d{1,3}%)(\s+(top|center|bottom|\d{1,3}%))?$/u)
    .default("center 42%"),
});

const CopyWordsV1Schema = z
  .strictObject({
    description: z.string().trim().default(""),
    eyebrow: z.string().trim().default(""),
    heading: z.string().trim().default(""),
  })
  .default({ description: "", eyebrow: "", heading: "" });

const CopyIntroSectionV1Schema = z
  .strictObject({
    body: z.array(z.string().trim()).default([]),
    eyebrow: z.string().trim().default(""),
  })
  .default({ body: [], eyebrow: "" });

export const BriefV1Schema = z
  .strictObject({
    schemaVersion: z.literal(1),
    business: BusinessV1Schema,
    services: z.array(z.string().trim().min(1)).min(3).max(8),
    copy: z
      .strictObject({
        intro: z.string().trim().default(""),
        introSection: CopyIntroSectionV1Schema,
        visitNote: z.string().trim().default(""),
        words: CopyWordsV1Schema,
      })
      .default({
        intro: "",
        introSection: { body: [], eyebrow: "" },
        visitNote: "",
        words: { description: "", eyebrow: "", heading: "" },
      }),
    images: ImageBriefV1Schema,
    style: StyleV1Schema
      .default({
        accentColor: "",
        heroObjectPosition: "center 42%",
        mood: "calm",
      }),
  })
  .transform((brief) => ({
    ...brief,
    services: Array.from(new Set(brief.services.map((service) => service.trim()).filter(Boolean))),
  }))
  .pipe(
    z.strictObject({
      schemaVersion: z.literal(1),
      business: z.strictObject({
        name: z.string(),
        type: z.string(),
        cityLabel: z.string(),
        primaryAction: z.string(),
        mapsUrl: z.string(),
        bookingUrl: z.string(),
        phone: z.string(),
        email: z.string(),
        address: z.string(),
        openingHours: z.string(),
      }),
      services: z.array(z.string()).min(3).max(8),
      copy: z.strictObject({
        intro: z.string(),
        introSection: z.strictObject({
          body: z.array(z.string()),
          eyebrow: z.string(),
        }),
        visitNote: z.string(),
        words: z.strictObject({
          description: z.string(),
          eyebrow: z.string(),
          heading: z.string(),
        }),
      }),
      images: z.strictObject({
        logo: z.string().optional(),
        hero: z.string(),
        feature: z.string(),
        stories: z.array(
          z.strictObject({
            title: z.string(),
            file: z.string(),
          }),
        ),
      }),
      style: z.strictObject({
        accentColor: z.string(),
        mood: z.string(),
        heroObjectPosition: z.string(),
      }),
    }),
  );

export type BriefV1 = z.infer<typeof BriefV1Schema>;

export const NormalizedBriefV1Schema = z.strictObject({
  schemaVersion: z.literal(1),
  inputDir: z.string().min(1),
  inputHash: z.string().min(1),
  slug: z.string().min(1),
  business: BusinessV1Schema,
  services: z.array(z.string()).min(3).max(8),
  copy: z.strictObject({
    intro: z.string(),
    introSection: z.strictObject({
      body: z.array(z.string()).min(1).max(4),
      eyebrow: z.string().min(1),
    }),
    visitNote: z.string(),
    words: z.strictObject({
      description: z.string().min(1),
      eyebrow: z.string().min(1),
      heading: z.string().min(1),
    }),
  }),
  images: ImageBriefV1Schema,
  style: StyleV1Schema,
  primaryCtaHref: z.string().url(),
});

export type NormalizedBriefV1 = z.infer<typeof NormalizedBriefV1Schema>;
