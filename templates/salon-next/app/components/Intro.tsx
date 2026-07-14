import Image from "next/image";

import { siteData } from "../data/siteData";

export function Intro() {
  return (
    <section className="border-b border-[color:var(--color-border)] bg-[color:var(--color-panel)]">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--color-sage)]">
            Consultation-led care
          </p>
          <h2 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">
            A focused salon demo built around real services, real images, and verified links.
          </h2>
        </div>
        <div className="relative min-h-80 overflow-hidden rounded-lg">
          <Image
            alt={siteData.assets.feature.alt}
            className="object-cover"
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            src={siteData.assets.feature.src}
            style={{ objectPosition: siteData.assets.feature.objectPosition ?? "center" }}
          />
        </div>
      </div>
    </section>
  );
}
