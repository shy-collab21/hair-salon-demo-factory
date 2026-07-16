import Image from "next/image";

import { siteData } from "../data/siteData";
import { ExternalLink } from "./ExternalLink";

export function Intro() {
  const openingHours =
    siteData.contact.openingHours || "Use the verified listing for current opening hours.";
  const phone = siteData.contact.phone || "Use the verified listing for the latest phone number.";

  return (
    <section
      className="relative border-y border-[color:var(--color-border)] bg-white py-12 sm:py-20"
      id="space"
    >
      <div className="mx-auto grid max-w-[1420px] items-center gap-0 px-5 sm:px-10 lg:grid-cols-[420px_1fr] lg:px-16">
        <aside className="z-10 border border-[color:var(--color-ink)] bg-white p-8 sm:p-10 lg:-mr-16">
          <p className="mb-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-accent)]">
            {siteData.copy.introSection.eyebrow}
          </p>

          <div className="space-y-5 text-[15px] leading-7 text-[color:var(--color-muted)]">
            {siteData.copy.introSection.body.map((paragraph, index) => (
              <p key={`${index}-${paragraph}`}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 border-t border-[color:var(--color-border)] pt-7">
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <dt className="font-semibold text-[color:var(--color-ink)]">Phone</dt>
                <dd className="mt-1 text-[color:var(--color-muted)]">{phone}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[color:var(--color-ink)]">Opening hours</dt>
                <dd className="mt-1 text-[color:var(--color-muted)]">{openingHours}</dd>
              </div>
            </dl>
            <ExternalLink
              className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-[color:var(--color-ink)] px-6 text-sm font-semibold !text-white transition hover:bg-[color:var(--color-accent-strong)]"
              href={siteData.business.mapsUrl}
              label="Open Google Maps"
            />
          </div>
        </aside>

        <div className="relative min-h-[430px] overflow-hidden sm:min-h-[620px]">
          <Image
            alt={siteData.assets.feature.alt}
            className="object-cover"
            fill
            sizes="(min-width: 1024px) 65vw, 100vw"
            src={siteData.assets.feature.src}
            style={{
              objectPosition: siteData.assets.feature.objectPosition ?? "center",
            }}
          />
        </div>
      </div>
    </section>
  );
}
