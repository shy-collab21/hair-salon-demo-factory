import Image from "next/image";

import { siteData } from "../data/siteData";
import { ExternalLink } from "./ExternalLink";

export function StoryTiles() {
  return (
    <section className="bg-[color:var(--color-page)]" id="stories">
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--color-sage)]">
            Photo stories
          </p>
          <h2 className="mt-3 text-4xl font-light leading-[1.12] sm:text-5xl">
            Images keep each demo specific.
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {siteData.storyTiles.map((story, index) => (
            <ExternalLink
              className="group block overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-panel)]"
              href={story.href}
              key={`${story.image.src}-${index}`}
              label={story.title}
            >
              <span className="relative block aspect-[4/3] overflow-hidden">
                <Image
                  alt={story.image.alt}
                  className="object-cover transition duration-500 group-hover:scale-105"
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  src={story.image.src}
                  style={{ objectPosition: story.image.objectPosition ?? "center" }}
                />
              </span>
              <span className="block p-5 text-2xl font-light">{story.title}</span>
            </ExternalLink>
          ))}
        </div>
      </div>
    </section>
  );
}
