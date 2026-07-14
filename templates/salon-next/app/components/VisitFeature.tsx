import { siteData } from "../data/siteData";
import { ExternalLink } from "./ExternalLink";

export function VisitFeature() {
  return (
    <section className="bg-[color:var(--color-panel-strong)]" id="visit">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--color-accent)]">
            Visit
          </p>
          <h2 className="mt-3 text-3xl font-semibold sm:text-5xl">Plan from verified details.</h2>
        </div>
        <div className="rounded-lg bg-[color:var(--color-panel)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <p className="text-lg leading-8 text-[color:var(--color-muted)]">{siteData.copy.visitNote}</p>
          <dl className="mt-8 grid gap-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-[color:var(--color-ink)]">Phone</dt>
              <dd className="mt-1 text-[color:var(--color-muted)]">
                {siteData.contact.phone || "Use the verified listing for the latest phone number."}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[color:var(--color-ink)]">Opening hours</dt>
              <dd className="mt-1 text-[color:var(--color-muted)]">
                {siteData.contact.openingHours ||
                  "Use the verified listing for current opening hours."}
              </dd>
            </div>
          </dl>
          <ExternalLink
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[color:var(--color-ink)] px-6 text-sm font-semibold text-white transition hover:bg-[color:var(--color-accent-strong)]"
            href={siteData.business.mapsUrl}
            label="Open Google Maps"
          />
        </div>
      </div>
    </section>
  );
}
