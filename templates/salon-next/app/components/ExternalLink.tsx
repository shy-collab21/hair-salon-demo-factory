import type { LinkItem } from "../data/siteData";

type ExternalLinkProps = LinkItem & {
  className?: string;
  children?: React.ReactNode;
};

export function ExternalLink({ children, className, href, label }: ExternalLinkProps) {
  return (
    <a
      aria-label={label}
      className={className}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children ?? label}
    </a>
  );
}
