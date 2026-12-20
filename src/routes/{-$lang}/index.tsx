import { createFileRoute } from "@tanstack/react-router";
import { Closing, Hero } from "@/components/home";
import { ObservatoryFeature } from "@/components/observatory";
import { QuestionIndex } from "@/components/questions";
import { FeaturedEssay } from "@/components/research";

export const Route = createFileRoute("/{-$lang}/")({ component: Home });

function Home() {
  return (
    <>
      <Hero />
      <section className="wrap section">
        <FeaturedEssay />
      </section>
      <ObservatoryFeature />
      <QuestionIndex />
      <Closing />
    </>
  );
}
