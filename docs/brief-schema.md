# Brief Schema v1

`brief.yaml` describes one merchant input directory. The generator rejects unknown fields and unsupported schema versions.

```yaml
schemaVersion: 1
business:
  name: "The Stylist"
  type: "Hair salon"
  cityLabel: "Chester salon"
  primaryAction: "Book Now"
  mapsUrl: "https://example.com/maps/the-stylist"
  bookingUrl: ""
  phone: ""
  email: ""
  address: ""
  openingHours: ""
services:
  - Hair
  - Colour
  - Styling
copy:
  intro: ""
  words:
    eyebrow: ""
    heading: ""
    description: ""
  introSection:
    eyebrow: ""
    body: []
  visitNote: ""
images:
  hero: "images/hero.jpg"
  feature: "images/interior.jpg"
  stories:
    - title: "Client Moments"
      file: "images/detail-1.jpg"
style:
  accentColor: ""
  mood: "calm"
  heroObjectPosition: "center 42%"
```

Rules:

- `schemaVersion` must be `1`.
- `business.name`, `type`, `cityLabel`, `primaryAction`, and `mapsUrl` are required.
- `mapsUrl` and non-empty `bookingUrl` must use `http:` or `https:`.
- `services` must contain 3 to 8 unique non-empty items.
- `copy.intro` is the hero intro. `copy.words` and `copy.introSection` are optional structured homepage copy blocks; empty fields are generated from verified brief data.
- `images.hero`, `images.feature`, and at least one story image are required.
- Image paths must be relative to the input directory and must not contain `..`.
- Empty phone, email, address, and opening hours are preserved as empty data; the generator must not invent facts.
