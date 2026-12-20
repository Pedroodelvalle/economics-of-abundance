import { createFileRoute, notFound } from "@tanstack/react-router";
import { Indicator, SourceList } from "@/components/observatory";
import { SectionLabel, TextLink, useLocale } from "@/components/ui";
import { datasetBySlug } from "@/content/datasets";
import { revisions } from "@/content/revisions";
import { term } from "@/lib/locale";

export const Route = createFileRoute("/{-$lang}/data/$slug")({
  loader: ({ params }) => {
    const data = datasetBySlug(params.slug);
    if (data) return data;
    const note = revisions.find((entry) => entry.slug === params.slug);
    if (!note) throw notFound();
    return note;
  },
  component: DatasetPage,
});

function DatasetPage() {
  const data = Route.useLoaderData();
  const lang = useLocale();
  if ("rows" in data) return <Indicator data={data} />;
  const related = datasetBySlug(data.related);
  if (!related) throw new Error("Missing related data");
  return (
    <article className="indicator wrap revision">
      <SectionLabel>
        {
          term(
            "Archived indicator · December 2026",
            "Indicador arquivado · Dezembro de 2026",
          )[lang]
        }
      </SectionLabel>
      <h1>{data.name[lang]}</h1>
      <p className="lead">{data.description[lang]}</p>
      <SourceList ids={[data.source]} />
      <TextLink href={`/data/${related.slug}`}>{related.name[lang]}</TextLink>
    </article>
  );
}
