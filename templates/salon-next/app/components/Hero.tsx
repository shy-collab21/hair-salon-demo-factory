import Image from "next/image";

import { siteData } from "../data/siteData";

export function Hero() {
  return (
    <section className="relative isolate h-[520px] overflow-hidden sm:h-[500px] lg:h-[450px]" id="top">
      <Image
        alt={siteData.assets.hero.alt}
        className="object-cover"
        fetchPriority="high"
        fill
        loading="eager"
        sizes="100vw"
        src={siteData.assets.hero.src}
        style={{
          objectPosition: siteData.assets.hero.objectPosition ?? "center",
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(23_20_18/.82),rgb(23_20_18/.48)_52%,rgb(23_20_18/.18))]" />
    </section>
  );
}
