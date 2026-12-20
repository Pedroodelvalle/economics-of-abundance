import { createFileRoute } from "@tanstack/react-router";
import { Areas, Publications } from "@/components/research";
import { PageHeading, useLocale } from "@/components/ui";
import { researchDescription } from "@/content/publications";
import { articles } from "@/lib/site";
export const Route = createFileRoute("/{-$lang}/research/")({ component: Research });
function Research() {
  const lang = useLocale();
  return (
    <>
      <PageHeading title={articles[lang]} subtitle={researchDescription[lang]} />
      <Publications />
      <Areas />
    </>
  );
}
