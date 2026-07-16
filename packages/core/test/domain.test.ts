import { describe, expect, it } from "vitest";

import type { BriefV1 } from "@storefront-demo/contracts";

import { createSafeSlug } from "../src/domain/createSlug.js";
import { normalizeBrief } from "../src/domain/normalizeBrief.js";

const brief: BriefV1 = {
  schemaVersion: 1,
  business: {
    address: "",
    bookingUrl: "",
    cityLabel: "Chester",
    email: "",
    mapsUrl: "https://maps.example.com/salon",
    name: "你好 Hair ✨",
    openingHours: "",
    phone: "",
    primaryAction: "Book",
    type: "Salon",
  },
  copy: {
    intro: "",
    introSection: {
      body: [],
      eyebrow: "",
    },
    visitNote: "",
    words: {
      description: "",
      eyebrow: "",
      heading: "",
    },
  },
  images: {
    feature: "images/interior.jpg",
    hero: "images/hero.jpg",
    stories: [{ file: "images/detail.jpg", title: "Detail" }],
  },
  services: ["Cut", "Colour", "Style"],
  style: {
    accentColor: "",
    heroObjectPosition: "center 42%",
    mood: "calm",
  },
};

describe("domain helpers", () => {
  it("creates safe fallback slugs for non-latin or emoji-only names", () => {
    expect(createSafeSlug("你好")).toMatch(/^store-[a-f0-9]{8}$/u);
    expect(createSafeSlug("✨✨")).toMatch(/^store-[a-f0-9]{8}$/u);
  });

  it("uses maps URL as primary CTA when booking URL is missing", () => {
    const normalized = normalizeBrief(brief, "/input/salon", "input-hash");

    expect(normalized.primaryCtaHref).toBe("https://maps.example.com/salon");
    expect(normalized.business.bookingUrl).toBe("");
    expect(normalized.copy.words.heading).toBe("你好 Hair ✨");
    expect(normalized.copy.introSection.body).toHaveLength(2);
  });

  it("preserves booking URL when present", () => {
    const normalized = normalizeBrief(
      { ...brief, business: { ...brief.business, bookingUrl: "https://book.example.com/salon" } },
      "/input/salon",
      "input-hash",
    );

    expect(normalized.primaryCtaHref).toBe("https://book.example.com/salon");
  });
});
