import type { ShareArt } from "@/lib/art";
import { type Bilingual, term } from "@/lib/locale";
import type { Source } from "./sources";

export type Revision = {
  slug: string;
  name: Bilingual;
  description: Bilingual;
  source: Source;
  image: ShareArt;
  related: string;
};

// Old links explain the original claim. A different measure gets its own URL.
export const revisions = [
  {
    slug: "youtube-attention",
    name: term("YouTube watch time", "Tempo de exibição no YouTube"),
    description: term(
      "Omdia dates its video count to December 2025. The public summary leaves the viewing period unspecified, so we couldn’t reproduce the watch-time share. Netflix publishes hours by title, which lets us check a different platform over time.",
      "A Omdia data a contagem de vídeos de dezembro de 2025. O resumo público não informa o período da audiência, por isso não conseguimos reproduzir a parcela do tempo assistido. A Netflix divulga horas por título, o que permite acompanhar outra plataforma ao longo do tempo.",
    ),
    source: "omdia",
    image: "cover",
    related: "netflix-attention",
  },
  {
    slug: "erdos-problems",
    name: term("Solutions to Erdős problems", "Soluções de problemas de Erdős"),
    description: term(
      "We couldn’t reconstruct the five original counts from dated primary records or verify the credit given to AI. We can check which questions the community has written in Lean. A formal statement can exist years before a solution.",
      "Não conseguimos reconstruir as cinco contagens originais a partir de registros datados nem confirmar a autoria atribuída à IA. Conseguimos conferir quais perguntas a comunidade escreveu em Lean. O enunciado formal pode existir anos antes da solução.",
    ),
    source: "erdosStats",
    image: "mathematics",
    related: "lean-statements",
  },
  {
    slug: "astra-mathematics",
    name: term("Astra on research mathematics", "Astra em problemas de matemática"),
    description: term(
      "OpenAI reported the scores from an internal evaluation. We don’t have the individual observations needed to repeat the comparison. Our separate catalogue study tracks a different question about formal statements.",
      "A OpenAI publicou as notas de uma avaliação interna. Faltam os resultados individuais para repetir a comparação. Em outro estudo, acompanhamos a formalização dos enunciados em um catálogo de problemas.",
    ),
    source: "astra",
    image: "discovery",
    related: "lean-statements",
  },
] as const satisfies readonly Revision[];
