import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { type Art, art, sizesFor, variant } from "@/lib/art";
import { type Locale, localeOf, localize } from "@/lib/locale";
import { publicFile } from "@/lib/paths";

export function useLocale() {
  return useLocation({ select: (loc) => localeOf(loc.pathname) });
}

type SiteLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  lang?: Locale;
  arrow?: boolean;
  label?: string;
  onClick?: () => void;
  current?: boolean;
};

export function SiteLink({
  href,
  children,
  className = "",
  lang,
  arrow,
  label,
  onClick,
  current,
}: SiteLinkProps) {
  const locale = useLocale();
  const external = /^https?:/.test(href);
  const attrs = {
    className: `${className}${arrow ? " with-arrow" : ""}`.trim() || undefined,
    "aria-label": label,
    onClick,
    "aria-current": current ? ("page" as const) : undefined,
  };
  const Icon = external ? ArrowUpRight : ArrowRight;
  const content = (
    <>
      {children}
      {arrow && <Icon aria-hidden="true" size={17} strokeWidth={1.65} />}
    </>
  );
  if (external)
    return (
      <a {...attrs} href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  if (!href.startsWith("/"))
    return (
      <a {...attrs} href={href}>
        {content}
      </a>
    );
  const [path, hash] = href.split("#");
  return (
    <Link
      {...attrs}
      to={localize(path || "/", lang ?? locale)}
      hash={hash}
      activeOptions={{ exact: true, includeHash: true }}
    >
      {content}
    </Link>
  );
}

export function TextLink(props: SiteLinkProps) {
  return <SiteLink arrow {...props} className={`text-link ${props.className ?? ""}`} />;
}

type PictureProps = {
  name: Art;
  priority?: boolean;
  alt: string;
  className?: string;
  sizes?: string;
  style?: ComponentProps<"img">["style"];
};

export function Picture({
  name,
  priority = false,
  alt,
  sizes = "(min-width: 1500px) 1344px, 91vw",
  ...attrs
}: PictureProps) {
  const [width, height] = art[name];
  const versions = sizesFor(name);
  return (
    <img
      {...attrs}
      alt={alt}
      src={publicFile(variant(name, versions[1] ?? width))}
      srcSet={versions.map((size) => `${publicFile(variant(name, size))} ${size}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
    />
  );
}

export function ArticleArt({
  name,
  alt,
  children,
}: {
  name: Art;
  alt: string;
  children?: ReactNode;
}) {
  return (
    <figure className="article-art">
      <Picture name={name} alt={alt} sizes="(max-width: 700px) 100vw, min(90vw, 920px)" />
      {children && <figcaption>{children}</figcaption>}
    </figure>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="eyebrow marked">{children}</p>;
}
export function PageHeading({
  kicker,
  title,
  subtitle,
  children,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-heading wrap">
      {kicker && <SectionLabel>{kicker}</SectionLabel>}
      <h1>{title}</h1>
      {subtitle && <p className="lead">{subtitle}</p>}
      {children}
    </header>
  );
}
