import { ArrowRight, MessagesSquare } from "lucide-react";
import { datasetBySlug } from "@/content/datasets";
import { publications } from "@/content/publications";
import { questions } from "@/content/questions";
import { term } from "@/lib/locale";
import { revealReading, revealSection } from "@/lib/reveal";
import { issue } from "@/lib/site";
import { IconAction } from "./icon-action";
import { SectionLabel, SiteLink, useLocale } from "./ui";

export function QuestionIndex() {
  const lang = useLocale();
  return (
    <section className="wrap section questions split" ref={revealSection}>
      <div className="questions-title">
        <SectionLabel>{term("Open questions", "Questões abertas")[lang]}</SectionLabel>
        <h2>{term("What if we’re wrong?", "E se estivermos errados?")[lang]}</h2>
      </div>
      <ol>
        {questions.map((q, i) => (
          <li className="question-row" key={q.id}>
            <SiteLink className="question-line" href={`/questions#${q.id}`}>
              <span className="index-number">0{i + 1}.</span>
              <span>{q.name[lang]}</span>
              <ArrowRight size={21} strokeWidth={1.4} aria-hidden="true" />
            </SiteLink>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function OpenQuestions() {
  const lang = useLocale();
  return (
    <section className="wrap detailed" ref={revealReading}>
      {questions.map((q, i) => (
        <article key={q.id} id={q.id} className="question-row">
          <h2>
            <span className="index-number">0{i + 1}.</span>
            {q.name[lang]}
          </h2>
          <div className="question-body">
            <p>{q.evidence[lang]}</p>
            <p>{q.test[lang]}</p>
            <div className="link-row">
              <IconAction
                href={issue(i + 1)}
                label={term("Join discussion on GitHub", "Conversar no GitHub")[lang]}
              >
                <MessagesSquare aria-hidden="true" />
              </IconAction>
              {q.datasets.map((slug) => {
                const data = datasetBySlug(slug);
                if (!data) throw new Error(`Missing source for ${q.id}: ${slug}`);
                return (
                  <SiteLink key={slug} href={`/data/${slug}`}>
                    {data.topic[lang]}
                  </SiteLink>
                );
              })}
              {q.id === "agents" && (
                <SiteLink href={publications.agency.path}>
                  {publications.agency.name[lang]}
                </SiteLink>
              )}
              {q.id === "distribution" && (
                <SiteLink href={publications.study.path}>
                  {publications.study.name[lang]}
                </SiteLink>
              )}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
