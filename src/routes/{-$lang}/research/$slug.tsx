import { createFileRoute, notFound } from "@tanstack/react-router";
import { Article } from "@/components/article";
import { type Publication, publications } from "@/content/publications";
export const Route = createFileRoute("/{-$lang}/research/$slug")({
  loader: ({ params }) => {
    const key = (Object.keys(publications) as Publication[]).find(
      (k) => publications[k].path === `/research/${params.slug}`,
    );
    if (!key) throw notFound();
    return key;
  },
  component: Read,
});
function Read() {
  const paper = Route.useLoaderData();
  return <Article key={paper} paper={paper} />;
}
