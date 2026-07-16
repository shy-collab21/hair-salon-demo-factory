import { describe, expect, it } from "vitest";

import { BriefV1Schema } from "../src/brief.js";

const fullBrief = {
  schemaVersion: 1,
  business: {
    name: "The Stylist",
    type: "Hair salon",
    cityLabel: "Chester",
    primaryAction: "Book an appointment",
    mapsUrl: "https://maps.example.com/the-stylist",
    bookingUrl: "https://booking.example.com/the-stylist",
    phone: "",
    email: "",
    address: "",
    openingHours: "",
  },
  services: ["Cut", "Colour", "Styling"],
  copy: {
    intro: "A calm salon.",
    introSection: {
      body: ["Plan a verified visit before booking."],
      eyebrow: "Visit",
    },
    visitNote: "Use the verified listing.",
    words: {
      description: "A focused salon preview.",
      eyebrow: "Chester",
      heading: "The Stylist",
    },
  },
  images: {
    hero: "images/hero.jpg",
    feature: "images/interior.jpg",
    stories: [
      { title: "Detail", file: "images/detail-1.jpg" },
      { title: "Colour", file: "images/detail-2.jpg" },
      { title: "Finish", file: "images/detail-3.jpg" },
    ],
  },
  style: {
    accentColor: "#a33d4f",
    mood: "calm",
    heroObjectPosition: "center 42%",
  },
};

describe("BriefV1Schema", () => {
  it("accepts a complete valid brief", () => {
    expect(BriefV1Schema.parse(fullBrief).business.name).toBe("The Stylist");
  });

  it("accepts the minimum valid brief and applies defaults", () => {
    const parsed = BriefV1Schema.parse({
      schemaVersion: 1,
      business: {
        name: "Minimal",
        type: "Salon",
        cityLabel: "Chester",
        primaryAction: "Book",
        mapsUrl: "https://maps.example.com/minimal",
      },
      services: ["Cut", "Colour", "Style"],
      images: {
        hero: "images/hero.jpg",
        feature: "images/interior.jpg",
        stories: [{ title: "Story", file: "images/detail.jpg" }],
      },
    });

    expect(parsed.business.bookingUrl).toBe("");
    expect(parsed.copy.intro).toBe("");
    expect(parsed.copy.words.heading).toBe("");
    expect(parsed.copy.introSection.body).toEqual([]);
    expect(parsed.style.heroObjectPosition).toBe("center 42%");
  });

  it("rejects unknown fields", () => {
    expect(() => BriefV1Schema.parse({ ...fullBrief, extra: true })).toThrow();
  });

  it("rejects unsafe URL protocols", () => {
    expect(() =>
      BriefV1Schema.parse({
        ...fullBrief,
        business: { ...fullBrief.business, bookingUrl: "javascript:alert(1)" },
      }),
    ).toThrow();
  });

  it("enforces service count boundaries after trimming and dedupe", () => {
    expect(
      BriefV1Schema.safeParse({
        ...fullBrief,
        services: ["One", "Two", "Three"],
      }).success,
    ).toBe(true);
    expect(
      BriefV1Schema.safeParse({
        ...fullBrief,
        services: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"],
      }).success,
    ).toBe(true);
    expect(BriefV1Schema.safeParse({ ...fullBrief, services: ["One", "Two"] }).success).toBe(false);
    expect(
      BriefV1Schema.safeParse({
        ...fullBrief,
        services: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"],
      }).success,
    ).toBe(false);
    expect(BriefV1Schema.safeParse({ ...fullBrief, services: ["One", "One", "Two"] }).success).toBe(false);
  });

  it("rejects absolute and escaping image paths", () => {
    expect(
      BriefV1Schema.safeParse({
        ...fullBrief,
        images: { ...fullBrief.images, hero: "../outside.jpg" },
      }).success,
    ).toBe(false);
    expect(
      BriefV1Schema.safeParse({
        ...fullBrief,
        images: { ...fullBrief.images, hero: "/tmp/hero.jpg" },
      }).success,
    ).toBe(false);
  });
});
