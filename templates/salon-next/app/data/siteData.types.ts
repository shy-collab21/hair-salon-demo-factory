export type ImageAsset = {
  alt: string;
  height: number;
  objectPosition?: string;
  src: string;
  width: number;
};

export type LinkItem = {
  href: string;
  label: string;
};

export type StoryTile = {
  href: string;
  image: ImageAsset;
  title: string;
};

export type SiteData = {
  schemaVersion: 1;
  business: {
    bookingUrl: string;
    cityLabel: string;
    mapsUrl: string;
    name: string;
    primaryAction: string;
    type: string;
  };
  contact: {
    address: string;
    email: string;
    openingHours: string;
    phone: string;
  };
  copy: {
    intro: string;
    introSection: {
      body: string[];
      eyebrow: string;
    };
    visitNote: string;
    words: {
      description: string;
      eyebrow: string;
      heading: string;
    };
  };
  assets: {
    feature: ImageAsset;
    hero: ImageAsset;
    logo: ImageAsset | null;
  };
  metadata: {
    description: string;
    ogImage: string;
    title: string;
  };
  navigation: LinkItem[];
  services: string[];
  storyTiles: StoryTile[];
  theme: {
    accentColor: string;
    mood: string;
  };
};
