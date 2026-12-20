import { ArrowUpRight, BookOpen, Globe } from "lucide-react";
import { letter, modes, principles } from "@/content/community";
import { publications } from "@/content/publications";
import { term } from "@/lib/locale";
import { revealReading, revealSection } from "@/lib/reveal";
import { author, contribute, date, newIssue, repo, social } from "@/lib/site";
import { disclosure } from "./endnotes";
import { IconAction } from "./icon-action";
import { LinkedInIcon, XIcon } from "./social-icons";
import { PageHeading, Picture, SiteLink, useLocale } from "./ui";

export function Participate() {
  const lang = useLocale();
  const footer = term(
    "\n\nRelevant interests and preferred credit\n\nPlease share only public material. Omit personal identifiers and private customer records.",
    "\n\nSe houver algum interesse pessoal ou profissional, conte aqui. Como você gostaria de receber o crédito?\n\nUse apenas fontes públicas. Deixe de fora dados pessoais e informações privadas de clientes.",
  )[lang];
  return (
    <>
      <PageHeading
        title={contribute[lang]}
        subtitle={
          term(
            "A few lines about something you’ve seen firsthand are enough. English or Portuguese is fine.",
            "Um parágrafo contando algo que você viu de perto já ajuda. Pode escrever em português ou inglês.",
          )[lang]
        }
      />
      <section className="wrap modes">
        {modes.map((item, i) => (
          <article key={item.title.en}>
            <span className="index-number">0{i + 1}.</span>
            <h2>{item.title[lang]}</h2>
            <p>{item.text[lang]}</p>
            <IconAction
              href={newIssue(item.title[lang], item.prompt[lang] + footer)}
              label={item.action[lang]}
            >
              <ArrowUpRight aria-hidden="true" />
            </IconAction>
          </article>
        ))}
      </section>
      <div className="wrap contribution-note">
        <p>
          {
            term(
              "Each link opens a draft on GitHub. Share only public material and disclose any relevant interests.",
              "Cada link abre um rascunho no GitHub. Use só material público e conte se você tem algum interesse no assunto.",
            )[lang]
          }
        </p>
        <IconAction
          href={`${repo}/blob/main/CONTRIBUTING.md`}
          label={term("How to contribute", "Como contribuir")[lang]}
        >
          <BookOpen aria-hidden="true" />
        </IconAction>
      </div>
    </>
  );
}

export function Contributors() {
  const lang = useLocale();
  return (
    <>
      <PageHeading title={term("Contributors", "Colaboradores")[lang]} />
      <article className="wrap section profile">
        <Picture
          name="pedro"
          alt={author}
          sizes="(max-width: 760px) 160px, 320px"
          priority
        />
        <div>
          <h2>{author}</h2>
          <p>
            {term("Founder of", "Fundador da")[lang]}{" "}
            <SiteLink href={social.conty}>Conty</SiteLink>
          </p>
          <p>
            {
              term(
                "Pedro started this project while trying to understand how a small company wins its first customers.",
                "Pedro começou este estudo com uma dúvida da própria empresa. Como é que um negócio pequeno conquista os primeiros clientes?",
              )[lang]
            }
          </p>
          <h3 className="eyebrow">
            {term("Articles and drafts", "Textos e estudos")[lang]}
          </h3>
          <ul>
            {Object.values(publications).map((item) => (
              <li key={item.path}>
                <SiteLink href={item.path}>{item.name[lang]}</SiteLink>
              </li>
            ))}
          </ul>
          <div className="link-row">
            <IconAction href={social.website} label={term("Website", "Site")[lang]}>
              <Globe aria-hidden="true" />
            </IconAction>
            <IconAction href={social.x} label="X · @pedrodv">
              <XIcon />
            </IconAction>
            <IconAction href={social.linkedin} label="LinkedIn">
              <LinkedInIcon />
            </IconAction>
            <IconAction href={social.github} label="GitHub" />
            <SiteLink href="/about#disclosure">{disclosure[lang]}</SiteLink>
          </div>
        </div>
      </article>
    </>
  );
}

export function FounderLetter() {
  const lang = useLocale();
  return (
    <>
      <PageHeading
        title={term("Why I started this", "Por que comecei a estudar isso")[lang]}
      >
        <div className="letter-signature">
          <Picture name="pedro" alt="" sizes="44px" priority />
          <p>
            <SiteLink href="/contributors">{author}</SiteLink> · {date[lang]}
          </p>
        </div>
      </PageHeading>
      <section className="wrap section founder-letter" ref={revealReading}>
        <div className="prose">
          {letter.map((line, i) =>
            i === 3 ? (
              <blockquote key={line.en}>{line[lang]}</blockquote>
            ) : i === letter.length - 1 ? (
              <p key={line.en}>
                <SiteLink href="/contribute">{line[lang]}</SiteLink>
              </p>
            ) : (
              <p key={line.en}>{line[lang]}</p>
            ),
          )}
        </div>
      </section>
    </>
  );
}
export function Principles() {
  const lang = useLocale();
  return (
    <section id="principles" className="wrap section principles" ref={revealSection}>
      <h2>{term("How we work", "Como fazemos a pesquisa")[lang]}</h2>
      <ol>
        {principles.map((item, i) => (
          <li key={item.name.en}>
            <span className="index-number">0{i + 1}.</span>
            <div>
              <h3>{item.name[lang]}</h3>
              <p>{item.description[lang]}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
