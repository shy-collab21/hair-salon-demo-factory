import { siteData } from "../data/siteData";
import { ExternalLink } from "./ExternalLink";

export function Footer() {
  return (
    <footer className="border-t border-[color:var(--color-border)] bg-[color:var(--color-ink)] text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="text-lg font-semibold">{siteData.business.name}</p>
          <p className="mt-1 text-sm text-white/64">{siteData.business.cityLabel}</p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-white/76">
          {siteData.navigation.map((item) => (
            <a className="transition hover:text-white" href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
          <ExternalLink
            className="transition hover:text-white"
            href={siteData.business.mapsUrl}
            label="Open listing"
          />
        </div>
      </div>
    </footer>
  );
}
