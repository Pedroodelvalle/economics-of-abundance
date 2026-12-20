import { publications } from "@/content/publications";
import { referenceGroups } from "@/content/sources";
import { term } from "@/lib/locale";
import { repo } from "@/lib/site";
import { IconAction } from "./icon-action";
import { SourceList } from "./observatory";
import { SiteLink, TextLink, useLocale } from "./ui";

export const methodology = term("How we got here", "Como chegamos até aqui");
export const references = term("References", "Referências");
export const disclosure = term("Conty and this project", "A Conty e este projeto");
export const limitations = term("What we still need to check", "O que falta conferir");

export function Disclosure() {
  const lang = useLocale();
  return (
    <p>
      {
        term(
          "I founded Conty, where we help companies work with creators. If distribution becomes more valuable, my company could benefit. We use no private customer data here. We used AI to help write, translate and illustrate these pages, find sources and check the calculations.",
          "Fundei a Conty, onde ajudamos empresas a trabalhar com criadores. Se a distribuição ganhar valor, minha empresa pode se beneficiar. Não usamos dados privados de clientes aqui. Usamos IA para escrever, traduzir e ilustrar estas páginas, buscar fontes e conferir os cálculos.",
        )[lang]
      }
    </p>
  );
}

export function Endnotes({ essay }: { essay: boolean }) {
  const lang = useLocale();
  return (
    <div className="endnotes">
      <section id="methodology">
        <h2>{methodology[lang]}</h2>
        <p>
          {
            term(
              "The idea came from looking at earlier shifts in the economy and reading company reports. We’ve sketched out five ways to test it. We haven’t run those tests yet, and the work hasn’t been peer reviewed.",
              "A ideia surgiu ao comparar mudanças na economia ao longo do tempo e ler relatórios de empresas. Pensamos em cinco maneiras de testar a tese. Ainda não fizemos esses testes e o texto não passou por revisão por pares.",
            )[lang]
          }
        </p>
        <div className="link-row">
          <TextLink href="/questions">
            {term("See the five tests", "Ver os cinco testes")[lang]}
          </TextLink>
          <IconAction
            href={`${repo}/blob/main/hypotheses.md`}
            label={term("Test details on GitHub", "Testes no GitHub")[lang]}
          />
        </div>
      </section>
      <section id="limitations">
        <h2>{limitations[lang]}</h2>
        <p>
          {
            term(
              "We keep the US and world employment estimates separate. Our Spotify figures measure playback per active account. The older catalogue estimates use different definitions, and the public YouTube report leaves the viewing period unclear.",
              "Mantemos separadas as estimativas de emprego dos Estados Unidos e do mundo. No Spotify, medimos horas de reprodução por conta ativa. As antigas estimativas do catálogo usam definições diferentes. O relatório público sobre o YouTube deixa em aberto o período da audiência.",
            )[lang]
          }
        </p>
        <p>
          {
            term(
              "Growth in electricity use cannot by itself establish how much additional demand efficiency created. The mathematics evaluation covers selected problems. A growing count of solved problems includes human work and older solutions that resurfaced.",
              "O aumento do consumo de eletricidade, sozinho, não indica quanta demanda surgiu com a maior eficiência. A avaliação de matemática cobre problemas selecionados. O total de soluções inclui trabalho humano e respostas antigas redescobertas.",
            )[lang]
          }
        </p>
        {essay && (
          <p>
            {
              term(
                "We still need primary sources for the Langley and geometry examples, who solved the problems counted in June, the meeting and its date, and the Starbucks valuation. The dialogue is a paraphrase. The coffee example alone can’t explain why a business gained value.",
                "Ainda precisamos conferir nas fontes originais os exemplos de Langley e de geometria, a autoria das soluções de junho, o encontro e sua data e o valor de mercado da Starbucks. O diálogo é uma paráfrase. O exemplo do café, por si só, não explica por que a empresa se valorizou.",
              )[lang]
            }
          </p>
        )}
        <div className="link-row">
          <TextLink href="/data">
            {term("Explore the data", "Explorar os dados")[lang]}
          </TextLink>
          <IconAction
            href={`${repo}/blob/main/references.md`}
            label={term("Source notes on GitHub", "Fontes no GitHub")[lang]}
          />
        </div>
      </section>
      <section id="references">
        <h2>{references[lang]}</h2>
        {referenceGroups.map((group) => (
          <div id={`ref-${group.id}`} key={group.id}>
            <h3>{group.title[lang]}</h3>
            <SourceList ids={group.ids} />
          </div>
        ))}
      </section>
      <section id="disclosure">
        <h2>{disclosure[lang]}</h2>
        <Disclosure />
        <SiteLink href="/about" className="text-link" arrow>
          {term("About the project", "Sobre o projeto")[lang]}
        </SiteLink>
      </section>
    </div>
  );
}

export function AgencyNotes() {
  const lang = useLocale();
  const source = publications.agency.github;
  return (
    <div className="endnotes">
      <section id="methodology">
        <h2>{methodology[lang]}</h2>
        <p>
          {
            term(
              "We checked the published figures against their source tables. Where public records allowed, we also repeated the calculations. For food choices we could verify only the published range. The field test is a proposal. We haven’t run it.",
              "Conferimos os números com as tabelas de origem e refizemos os cálculos quando havia dados públicos. Na comparação de escolhas de alimentos, só pudemos conferir os resultados publicados. O teste de compras é uma proposta. Ainda não o realizamos.",
            )[lang]
          }
        </p>
        <div className="link-row">
          <SiteLink href="/questions#agents" arrow>
            {term("The open question", "A questão em aberto")[lang]}
          </SiteLink>
          <IconAction
            href={`${source}/protocol.md`}
            label={term("Field test design on GitHub", "Desenho do teste no GitHub")[lang]}
          />
        </div>
      </section>
      <section id="references">
        <h2>{references[lang]}</h2>
        <p>
          {
            term(
              "The links above lead to the evidence for each claim. The source notes include the survey questions, the limits of each comparison and our checks on the forecasts.",
              "Os links do texto levam às evidências de cada trecho. Nas notas de pesquisa estão as perguntas originais, os limites de cada comparação e as verificações das previsões.",
            )[lang]
          }
        </p>
        <div className="link-row">
          <TextLink href="/data">
            {term("Explore the data", "Explorar os dados")[lang]}
          </TextLink>
          <IconAction
            href={`${source}/README.md`}
            label={term("Source notes on GitHub", "Notas sobre as fontes no GitHub")[lang]}
          />
        </div>
      </section>
      <section id="disclosure">
        <h2>{disclosure[lang]}</h2>
        <p>
          {
            term(
              "Pedro Del Valle founded Conty, which works with creators and could benefit if distribution gains value. We used no private customer data. AI assisted with research, writing, translation, code and illustrations. This note hasn’t been peer reviewed.",
              "Pedro Del Valle fundou a Conty, que trabalha com criadores e pode se beneficiar se a distribuição ganhar valor. Não usamos dados privados de clientes. A IA ajudou na pesquisa, redação, tradução, programação e ilustração. Esta nota ainda não passou por revisão por pares.",
            )[lang]
          }
        </p>
      </section>
    </div>
  );
}
