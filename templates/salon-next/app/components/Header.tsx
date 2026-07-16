import type { CSSProperties } from "react";

import { siteData } from "../data/siteData";

const desktopAppointmentButtonStyle = {
  alignItems: "center",
  background: "rgb(255, 255, 255)",
  border: "1px solid var(--color-ink)",
  borderRadius: 0,
  boxShadow: "none",
  color: "rgb(0, 0, 0)",
  cursor: "pointer",
  display: "inline-flex",
  fontFamily: "var(--font-editorial)",
  fontSize: "16px",
  fontStyle: "normal",
  fontWeight: 300,
  justifyContent: "center",
  letterSpacing: "normal",
  lineHeight: "normal",
  minHeight: "44px",
  minWidth: "170px",
  padding: "10px 28px",
  textAlign: "center",
  textDecoration: "none",
  WebkitFontSmoothing: "antialiased",
} as CSSProperties;

function createPhoneHref(phone: string): string {
  const normalizedPhone = phone.replace(/[^\d+]/gu, "");

  return normalizedPhone ? `tel:${normalizedPhone}` : "";
}

export function Header() {
  const primaryHref = siteData.business.bookingUrl || siteData.business.mapsUrl;
  const salonPhoneHref = createPhoneHref(siteData.contact.phone);
  const appointmentHref = salonPhoneHref || primaryHref;
  const appointmentLabel = salonPhoneHref ? "CALL THE SALON" : siteData.business.primaryAction;
  const appointmentIsExternal = !salonPhoneHref;

  return (
    <header className="sticky top-0 z-30 border-b border-[color:var(--color-border)] bg-white backdrop-blur">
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
          <span className="truncate font-[family-name:var(--font-jost)] text-2xl font-medium tracking-normal sm:text-3xl">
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

        <a
          aria-label={appointmentLabel}
          className="hidden transition duration-200 hover:-translate-y-px lg:inline-flex"
          href={appointmentHref}
          rel={appointmentIsExternal ? "noopener noreferrer" : undefined}
          style={desktopAppointmentButtonStyle}
          target={appointmentIsExternal ? "_blank" : undefined}
        >
          {appointmentLabel}
        </a>
      </div>
    </header>
  );
}
