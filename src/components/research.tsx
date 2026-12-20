import { ArrowRight } from "lucide-react";
import { areas, publicationHeading, publications } from "@/content/publications";
import { captions } from "@/lib/art";
import { term } from "@/lib/locale";
import { revealSection } from "@/lib/reveal";
import { author, date } from "@/lib/site";
import { Picture, SectionLabel, SiteLink, TextLink, useLocale } from "./ui";

export function FeaturedEssay({ onResearchPage = false }: { onResearchPage?: boolean }) {
  const lang = useLocale();
  const { essay } = publications;
  return (
    <article className="featured" ref={revealSection}>
      <div className="feature-title">
        <SectionLabel>{term("Where it started", "Como tudo começou")[lang]}</SectionLabel>
        <h2>{publicationHeading(essay.name[lang])}</h2>
      </div>
      <Picture
        name={essay.image}
        alt={captions[essay.image][lang]}
        priority={onResearchPage}
        sizes="(min-width: 760px) 48vw, 92vw"
      />
      <div>
        <p className="pub-lead">{essay.description[lang]}</p>
        {onResearchPage && (
          <p className="byline">
            {author} · {date[lang]}
          </p>
        )}
        <TextLink
          className="stretched"
          href={essay.path}
          label={`${essay.cta[lang]} · ${essay.name[lang]}`}
        >
          {essay.cta[lang]}
        </TextLink>
      </div>
    </article>
  );
}

export function Publications() {
  const lang = useLocale();
  const { agency, manuscript, study } = publications;
  return (
    <section className="section wrap publications">
      <FeaturedEssay onResearchPage />
      {[agency, manuscript, study].map((pub) => (
        <article key={pub.path} className="publication-row">
          <p className="eyebrow pub-type">
            <span>{pub.type[lang]}</span>
            {"version" in pub && ` · v${pub.version}`}
          </p>
          <div>
            <h2>
              <SiteLink className="stretched" href={pub.path}>
                {pub.name[lang]}
              </SiteLink>
            </h2>
            <p>{pub.description[lang]}</p>
          </div>
          <ArrowRight size={24} strokeWidth={1.4} aria-hidden="true" />
        </article>
      ))}
    </section>
  );
}

export function Areas() {
  const lang = useLocale();
  return (
    <section className="section wrap">
      <h2>{term("What we’re looking into", "O que queremos entender")[lang]}</h2>
      <div className="areas">
        {areas.map(({ id, name, image, question }) => (
          <article key={id} ref={revealSection}>
            <Picture
              name={image}
              alt={captions[image][lang]}
              sizes="(min-width: 760px) 30vw, 90vw"
            />
            <h3>
              <SiteLink
                className="stretched"
                href={`${publications.manuscript.path}#${id}`}
              >
                {name[lang]}
              </SiteLink>
            </h3>
            <p>{question[lang]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
