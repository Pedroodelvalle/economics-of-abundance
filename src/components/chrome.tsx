import { useLocation } from "@tanstack/react-router";
import { Check, ChevronDown, Menu, MessageCircle, Newspaper, Rss, X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { basePath, language, languageNames, locales, localize, term } from "@/lib/locale";
import { bindMenus } from "@/lib/menus";
import { publicPaths } from "@/lib/metadata";
import { directoryPath, mount, publicFile } from "@/lib/paths";
import { author, date, founded, navigation, project, repo, social } from "@/lib/site";
import { IconAction } from "./icon-action";
import { XIcon } from "./social-icons";
import { SiteLink, useLocale } from "./ui";

function Wordmark() {
  return (
    <SiteLink href="/" className="wordmark" label={project}>
      <img src={publicFile("/mark.svg")} width="46" height="46" alt="" />
      <span>
        The Economics
        <br />
        <i>of</i> Abundance
      </span>
    </SiteLink>
  );
}

function Caret() {
  return <ChevronDown aria-hidden="true" size={14} strokeWidth={1.7} />;
}

const noSubscription = () => () => {};
function Languages() {
  const client = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const { pathname, searchStr, hash } = useLocation();
  const locale = useLocale();
  const base = publicPaths.includes(pathname) ? basePath(pathname) : "/";
  // The URL query and fragment are only known after hydration on a static host.
  const suffix = client ? searchStr + (hash ? `#${hash}` : "") : "";
  return (
    <details name="masthead" className="dropdown languages">
      <summary>
        {locale.toUpperCase()}
        <span className="sr-only">
          {" "}
          · {term("Change language", "Mudar idioma")[locale]}
        </span>
        <Caret />
      </summary>
      <div className="dropdown-panel">
        {locales.map((lang) =>
          lang === locale ? (
            <span key={lang} lang={language[lang]} aria-current="true">
              {languageNames[lang]}
              <Check size={15} strokeWidth={1.8} aria-hidden="true" />
            </span>
          ) : (
            <a
              key={lang}
              href={
                publicFile(mount ? directoryPath(localize(base, lang)) : localize(base, lang)) +
                suffix
              }
              hrefLang={language[lang]}
              lang={language[lang]}
            >
              {languageNames[lang]}
            </a>
          ),
        )}
      </div>
    </details>
  );
}

type Group = (typeof navigation)[number];
function NavigationLinks({ group, current }: { group: Group; current: string }) {
  const locale = useLocale();
  return (
    <div className="nav-group">
      {group.links.map(({ path, name }) => (
        <SiteLink
          href={path}
          key={path}
          current={current === path || current.startsWith(`${path}/`)}
        >
          {name[locale]}
        </SiteLink>
      ))}
    </div>
  );
}

export function Header() {
  const locale = useLocale();
  const current = useLocation({ select: (loc) => basePath(loc.pathname) });
  return (
    <header className="masthead">
      <a className="skip" href="#main">
        {term("Skip to content", "Ir para o conteúdo")[locale]}
      </a>
      <div className="wrap masthead-inner">
        <Wordmark />
        <nav
          className="main-nav"
          ref={bindMenus}
          aria-label={term("Main", "Principal")[locale]}
        >
          {navigation.map((group) => (
            <details key={group.title.en} name="masthead" className="dropdown desktop-nav">
              <summary>
                {group.title[locale]}
                <Caret />
              </summary>
              <div className="dropdown-panel">
                <NavigationLinks group={group} current={current} />
              </div>
            </details>
          ))}
          <IconAction href={repo} className="repo-link" label="GitHub" />
          <Languages />
          <details name="masthead" className="dropdown mobile-nav">
            <summary>
              <span className="menu-open">
                <span className="sr-only">{term("Open menu", "Abrir menu")[locale]}</span>
                <Menu size={22} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="menu-close">
                <span className="sr-only">{term("Close menu", "Fechar menu")[locale]}</span>
                <X size={22} strokeWidth={1.6} aria-hidden="true" />
              </span>
            </summary>
            <div className="dropdown-panel">
              {navigation.map((group) => (
                <NavigationLinks group={group} key={group.title.en} current={current} />
              ))}
            </div>
          </details>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  const locale = useLocale();
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <Wordmark />
        <p>
          {founded[locale]} <SiteLink href="/about">{author}</SiteLink> · {date[locale]}
        </p>
        <nav className="footer-links" aria-label={term("Footer", "Rodapé")[locale]}>
          <IconAction href={repo} label="GitHub" />
          {import.meta.env.VITE_SUBSTACK_URL && (
            <IconAction href={import.meta.env.VITE_SUBSTACK_URL} label="Substack">
              <Newspaper aria-hidden="true" />
            </IconAction>
          )}
          <IconAction href={social.x} label="X · @pedrodv">
            <XIcon />
          </IconAction>
          <IconAction href={publicFile(localize("/feed.xml", locale))} label="RSS">
            <Rss aria-hidden="true" />
          </IconAction>
          <IconAction
            href={`${repo}/issues/new`}
            label={term("Contact via GitHub", "Contato pelo GitHub")[locale]}
          >
            <MessageCircle aria-hidden="true" />
          </IconAction>
        </nav>
      </div>
    </footer>
  );
}
