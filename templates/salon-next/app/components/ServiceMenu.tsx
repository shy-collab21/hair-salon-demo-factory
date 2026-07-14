import { siteData } from "../data/siteData";

export function ServiceMenu() {
  return (
    <section className="bg-[color:var(--color-page)]" id="services">
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--color-gold)]">
              Services
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-5xl">What clients can explore</h2>
          </div>
          <p className="max-w-md text-base leading-7 text-[color:var(--color-muted)]">
            Service names come directly from the merchant brief. Prices and promises are not invented.
          </p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {siteData.services.map((service, index) => (
            <div
              className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-panel)] p-5"
              key={service}
            >
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--color-muted)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-5 text-xl font-semibold">{service}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
