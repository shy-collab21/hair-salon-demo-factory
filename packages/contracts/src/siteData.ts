import { z } from "zod";

export const ImageAssetSchema = z.strictObject({
  alt: z.string().min(1),
  height: z.number().int().positive(),
  objectPosition: z.string().optional(),
  src: z.string().min(1),
  width: z.number().int().positive(),
});

export const SiteDataV1Schema = z.strictObject({
  schemaVersion: z.literal(1),
  business: z.strictObject({
    bookingUrl: z.string(),
    cityLabel: z.string().min(1),
    mapsUrl: z.string().url(),
    name: z.string().min(1),
    primaryAction: z.string().min(1),
    type: z.string().min(1),
  }),
  contact: z.strictObject({
    address: z.string(),
    email: z.string(),
    openingHours: z.string(),
    phone: z.string(),
  }),
  copy: z.strictObject({
    intro: z.string().min(1),
    introSection: z.strictObject({
      body: z.array(z.string().min(1)).min(1).max(4),
      eyebrow: z.string().min(1),
    }),
    visitNote: z.string().min(1),
    words: z.strictObject({
      description: z.string().min(1),
      eyebrow: z.string().min(1),
      heading: z.string().min(1),
    }),
  }),
  assets: z.strictObject({
    feature: ImageAssetSchema,
    hero: ImageAssetSchema,
    logo: ImageAssetSchema.nullable(),
  }),
  metadata: z.strictObject({
    description: z.string().min(1),
    ogImage: z.string().min(1),
    title: z.string().min(1),
  }),
  navigation: z.array(
    z.strictObject({
      href: z.string().min(1),
      label: z.string().min(1),
    }),
  ),
  services: z.array(z.string().min(1)).min(3).max(8),
  storyTiles: z.array(
    z.strictObject({
      href: z.string().min(1),
      image: ImageAssetSchema,
      title: z.string().min(1),
    }),
  ),
  theme: z.strictObject({
    accentColor: z.string().min(1),
    mood: z.string().min(1),
  }),
});

export type SiteDataV1 = z.infer<typeof SiteDataV1Schema>;
