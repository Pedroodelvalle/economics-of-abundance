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
      "A Omdia contou os vídeos em dezembro de 2025. O resumo público não diz de quando são os dados de audiência. Sem essa informação, não conseguimos refazer a conta. A Netflix publica as horas por título, o que permite acompanhar a audiência ao longo do tempo em outra plataforma.",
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
      "Não encontramos registros com as datas necessárias pra refazer as cinco contagens nem pra confirmar quais problemas a IA resolveu. Conseguimos conferir quais enunciados a comunidade já escreveu em Lean. Entre escrever o problema e conseguir resolvê-lo podem se passar anos.",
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
      "A OpenAI publicou as notas de um teste interno. Sem os resultados de cada problema, não conseguimos repetir a comparação. Em outro estudo, acompanhamos quantos enunciados de um catálogo de matemática ganharam uma versão que o computador consegue ler.",
    ),
    source: "astra",
    image: "discovery",
    related: "lean-statements",
  },
] as const satisfies readonly Revision[];
