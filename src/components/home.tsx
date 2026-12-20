import { Expand, X } from "lucide-react";
import { type MouseEvent, useRef } from "react";
import { art, captions, variant } from "@/lib/art";
import { term } from "@/lib/locale";
import { publicFile } from "@/lib/paths";
import { revealSection } from "@/lib/reveal";
import { mission } from "@/lib/site";
import { Picture, TextLink, useLocale } from "./ui";

const description = captions.cover;

export function Hero() {
  const locale = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !dialog.current?.showModal
    )
      return;
    event.preventDefault();
    dialog.current.showModal();
  };
  const view = term("View full illustration", "Ver ilustração completa")[locale];
  return (
    <section className="hero wrap" aria-labelledby="hero-title">
      <div className="hero-intro">
        <h1 id="hero-title">
          {locale === "en" ? (
            <>
              What remains scarce when <br />
              intelligence becomes <em>abundant?</em>
            </>
          ) : (
            <>
              O que vai continuar escasso <br />
              quando a inteligência for <em>abundante?</em>
            </>
          )}
        </h1>
        <p className="lead">{mission[locale]}</p>
      </div>
      <figure>
        <a
          href={publicFile(variant("cover", art.cover[0]))}
          onClick={open}
          className="cover"
          aria-haspopup="dialog"
          aria-label={view}
        >
          <Picture
            priority
            name="cover"
            sizes="(max-width: 640px) 160vw, (min-width: 1500px) 1344px, 91vw"
            alt={description[locale]}
          />
          <span className="expand">
            <Expand size={18} strokeWidth={1.6} />
          </span>
        </a>
      </figure>
      <dialog ref={dialog} aria-label={view} className="lightbox" closedby="any">
        <button
          type="button"
          className="lightbox-close"
          aria-label={term("Close", "Fechar")[locale]}
          onClick={() => dialog.current?.close()}
        >
          <X size={26} strokeWidth={1.5} />
        </button>
        <Picture name="cover" alt={description[locale]} sizes="100vw" />
      </dialog>
    </section>
  );
}

export function Closing() {
  const lang = useLocale();
  const signup = import.meta.env.VITE_NEWSLETTER_FORM_URL;
  return (
    <section className="wrap section closing" ref={revealSection}>
      <Picture
        name="ambition"
        alt={captions.ambition[lang]}
        sizes="(min-width: 830px) 48vw, 92vw"
      />
      <div>
        {signup ? (
          <>
            <h2>
              {
                term("Get new articles by email.", "Receba os próximos textos por e-mail.")[
                  lang
                ]
              }
            </h2>
            <form method="post" action={signup}>
              <input
                type="email"
                aria-label={term("Your email address", "Seu e-mail")[lang]}
                name="email"
                autoComplete="email"
                placeholder={term("Your email address", "Seu e-mail")[lang]}
                required
              />
              <button type="submit" className="button">
                {term("Subscribe", "Assinar")[lang]}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2>
              {
                term(
                  "Tell us what’s changed in your work.",
                  "Conta pra gente o que mudou no seu trabalho.",
                )[lang]
              }
            </h2>
            <TextLink href="/contribute">
              {term("How to contribute", "Como contribuir")[lang]}
            </TextLink>
          </>
        )}
      </div>
    </section>
  );
}
