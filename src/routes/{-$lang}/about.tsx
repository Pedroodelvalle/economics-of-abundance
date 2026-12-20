import { createFileRoute } from "@tanstack/react-router";
import { FounderLetter, Principles } from "@/components/community";
import { Disclosure, disclosure } from "@/components/endnotes";
import { useLocale } from "@/components/ui";
export const Route = createFileRoute("/{-$lang}/about")({ component: About });
function About() {
  const lang = useLocale();
  return (
    <>
      <FounderLetter />
      <Principles />
      <section className="wrap section guide" id="disclosure">
        <h2>{disclosure[lang]}</h2>
        <div>
          <Disclosure />
        </div>
      </section>
    </>
  );
}
