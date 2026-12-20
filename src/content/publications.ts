import type { ShareArt } from "@/lib/art";
import { type Bilingual, term } from "@/lib/locale";
import { agencyRevision, draftRevision, original, repo } from "@/lib/site";

export const publications = {
  essay: {
    path: "/research/services-are-the-new-software",
    name: term(
      "Services Are the New Software. What’s Next?",
      "Serviços são o novo software. E o que vem depois?",
    ),
    type: term("Article", "Artigo"),
    description: term(
      "If a thousand companies could do the same job at almost no cost, which one would you back?",
      "Se mil empresas fizessem o mesmo trabalho por quase nada, em qual delas você apostaria?",
    ),
    cta: term("Read article", "Ler o artigo"),
    version: "0.1",
    github: `${repo}/blob/${original}`,
    image: "shop",
  },
  agency: {
    path: "/research/who-decides-what-we-buy",
    name: term("Who decides what we buy?", "Quem decide o que a gente compra?"),
    type: term("Research note", "Nota de pesquisa"),
    description: term(
      "A good gift says something about how well you know someone.",
      "Às vezes, o que faz um presente ser especial é saber que alguém pensou em você.",
    ),
    version: "0.4",
    github: `${repo}/blob/${agencyRevision}/research/agency`,
    image: "records",
  },
  manuscript: {
    path: "/research/the-economics-of-abundance",
    name: term("The Economics of Abundance", "A economia da abundância"),
    type: term("Draft", "Rascunho"),
    description: term(
      "Artificial intelligence, production costs and the value of distribution",
      "Inteligência artificial, custos de produção e o valor da distribuição",
    ),
    version: "0.3",
    github: `${repo}/blob/${draftRevision}`,
    image: "history",
  },
  study: {
    path: "/research/the-cost-of-being-chosen",
    name: term("The Cost of Being Chosen", "O custo de ser escolhido"),
    type: term("Proposed study", "Proposta de estudo"),
    description: term(
      "When it costs less to make a product, does it cost more to win a customer?",
      "Quando produzir fica mais barato, conquistar um cliente fica mais caro?",
    ),
    github: `${repo}/blob/main/hypotheses.md#distribution`,
    image: "race",
  },
} as const satisfies Record<
  string,
  {
    path: string;
    name: Bilingual;
    type: Bilingual;
    description: Bilingual;
    cta?: Bilingual;
    github: string;
    image: ShareArt;
    version?: string;
  }
>;

export type Publication = keyof typeof publications;

// Keep the Portuguese question together without adding nonbreaking spaces to citations.
export function publicationHeading(title: string) {
  return title.replace("E o que ", "E\u00a0o\u00a0que ");
}

export const areas = [
  {
    id: "computing",
    image: "energy",
    name: term("The cost of intelligence", "O custo da inteligência"),
    question: term(
      "If a small team can afford the model, can it also afford the chips and electricity to run it?",
      "Uma equipe pequena já consegue pagar pelo modelo. E pelos chips e pela energia que ele consome?",
    ),
  },
  {
    id: "discovery",
    image: "discovery",
    name: term("The pace of discovery", "O ritmo das descobertas"),
    question: term(
      "If a million hypotheses fit on a laptop, who gets time in the lab?",
      "Se dá pra levantar um milhão de hipóteses num computador, quem consegue espaço no laboratório pra testar as melhores?",
    ),
  },
  {
    id: "choice",
    image: "records",
    name: term("How we choose", "Como escolhemos"),
    question: term(
      "How did you first hear about your favorite artist?",
      "Como você descobriu seu artista favorito?",
    ),
  },
] as const;
export const researchDescription = term(
  "What if building a product gets easier and finding a customer gets harder?",
  "E se o produto ficar cada vez mais fácil de fazer e o cliente cada vez mais difícil de conquistar?",
);
