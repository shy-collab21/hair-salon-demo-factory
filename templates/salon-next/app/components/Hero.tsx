import Image from "next/image";

import { siteData } from "../data/siteData";
import { ExternalLink } from "./ExternalLink";

export function Hero() {
  const primaryHref = siteData.business.bookingUrl || siteData.business.mapsUrl;

  return (
    <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden" id="top">
      <Image
        alt={siteData.assets.hero.alt}
        className="object-cover"
        fill
        priority
        sizes="100vw"
        src={siteData.assets.hero.src}
        style={{ objectPosition: siteData.assets.hero.objectPosition ?? "center" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(23_20_18/.82),rgb(23_20_18/.44)_48%,rgb(23_20_18/.12))]" />

      <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl items-end px-5 pb-16 pt-24 sm:px-8 lg:pb-20">
        <div className="max-w-3xl text-white">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-white/78">
            {siteData.business.cityLabel} · {siteData.business.type}
          </p>
          <h1 className="text-balance text-5xl font-semibold leading-[1.02] sm:text-7xl">
            {siteData.business.name}
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-white/86 sm:text-xl">
            {siteData.copy.intro}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ExternalLink
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[color:var(--color-accent)] px-6 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[color:var(--color-accent-strong)]"
              href={primaryHref}
              label={siteData.business.primaryAction}
            />
            <ExternalLink
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/12"
              href={siteData.business.mapsUrl}
              label="Open verified listing"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
