import { siteData } from "../data/siteData";

export function Words() {
  return (
    <section className="mx-auto max-w-3xl bg-white px-6 py-16 text-center sm:py-20" id="words">
      <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[color:var(--color-accent)]">
        {siteData.copy.words.eyebrow}
      </p>
      <h1 className="text-4xl font-medium tracking-normal text-[color:var(--color-ink)] sm:text-4xl">
        {siteData.copy.words.heading}
      </h1>
      <div className="mx-auto my-7 h-px w-20 bg-[color:var(--color-border)]" />
      <p className="text-pretty text-base leading-8 text-[color:var(--color-muted)]">
        {siteData.copy.words.description}
      </p>
    </section>
  );
}
