import { createFileRoute } from "@tanstack/react-router";
import { IconAction } from "@/components/icon-action";
import { OpenQuestions } from "@/components/questions";
import { PageHeading, useLocale } from "@/components/ui";
import { term } from "@/lib/locale";
import { repo } from "@/lib/site";
export const Route = createFileRoute("/{-$lang}/questions")({ component: Questions });
function Questions() {
  const lang = useLocale();
  return (
    <>
      <PageHeading
        title={term("Open questions", "Questões abertas")[lang]}
        subtitle={
          <>
            {
              term(
                "Five ideas we’d like to test. We haven’t run these experiments yet.",
                "Cinco ideias que queremos testar. Ainda não fizemos esses experimentos.",
              )[lang]
            }
            <IconAction
              href={`${repo}/blob/main/hypotheses.md`}
              label={term("All five tests on GitHub", "Os cinco testes no GitHub")[lang]}
            />
          </>
        }
      />
      <OpenQuestions />
    </>
  );
}
