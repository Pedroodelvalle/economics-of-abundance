import { createFileRoute, notFound } from "@tanstack/react-router";
import { Indicator } from "@/components/observatory";
import { datasetBySlug } from "@/content/datasets";
export const Route = createFileRoute("/{-$lang}/data/$slug")({
  loader: ({ params }) => {
    const data = datasetBySlug(params.slug);
    if (!data) throw notFound();
    return data;
  },
  component: DatasetPage,
});
function DatasetPage() {
  const data = Route.useLoaderData();
  return <Indicator data={data} />;
}
