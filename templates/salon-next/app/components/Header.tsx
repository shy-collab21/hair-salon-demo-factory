import { siteData } from "../data/siteData";
import { ExternalLink } from "./ExternalLink";

export function Header() {
  const primaryHref = siteData.business.bookingUrl || siteData.business.mapsUrl;

  return (
    <header className="sticky top-0 z-30 border-b border-[color:var(--color-border)] bg-[color:var(--color-page)]/92 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <a className="flex min-w-0 items-center gap-3" href="#top" aria-label={siteData.business.name}>
          {siteData.assets.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={siteData.assets.logo.alt}
              className="h-9 w-9 shrink-0 rounded-full object-contain"
              src={siteData.assets.logo.src}
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-ink)] text-sm font-semibold text-white">
              {siteData.business.name.slice(0, 1)}
            </span>
          )}
          <span className="truncate text-sm font-semibold uppercase tracking-[0.18em]">
            {siteData.business.name}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 text-sm sm:flex">
          {siteData.navigation.map((item) => (
            <a className="text-[color:var(--color-muted)] transition hover:text-[color:var(--color-ink)]" href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <ExternalLink
          className="rounded-full bg-[color:var(--color-ink)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[color:var(--color-accent-strong)]"
          href={primaryHref}
          label={siteData.business.primaryAction}
        />
      </div>
    </header>
  );
}
