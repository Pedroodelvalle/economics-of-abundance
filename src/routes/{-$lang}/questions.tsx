import { createFileRoute } from "@tanstack/react-router";
import { IconAction } from "@/components/icon-action";
import { OpenQuestions } from "@/components/questions";
import { PageHeading, TextLink, useLocale } from "@/components/ui";
import { term } from "@/lib/locale";
import { repo } from "@/lib/site";

export const Route = createFileRoute("/{-$lang}/questions")({ component: Questions });
function Questions() {
  const lang = useLocale();
  return (
    <>
      <PageHeading
        kicker={term("Five open questions", "Cinco perguntas em aberto")[lang]}
        title={term("Our first answers", "Nossas primeiras respostas")[lang]}
        subtitle={
          term(
            "If a thousand companies can do the same job, an introduction to the right customer could be worth a lot. How much would you pay for it if you could reach that customer yourself?",
            "Se mil empresas fazem o mesmo trabalho, uma boa indicação pode valer muito. Mas quanto você pagaria por ela se pudesse chegar ao mesmo cliente por conta própria?",
          )[lang]
        }
      >
        <div className="link-row question-nav">
          <TextLink href="#forecasts">
            {term("Our forecasts for 2027", "Previsões para 2027")[lang]}
          </TextLink>
          <IconAction
            href={`${repo}/blob/main/hypotheses.md`}
            label={
              term("Five proposed tests on GitHub", "Como testar cada ideia no GitHub")[
                lang
              ]
            }
          />
        </div>
      </PageHeading>
      <OpenQuestions />
    </>
  );
}
