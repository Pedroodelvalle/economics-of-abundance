import { publications } from "@/content/publications";
import { referenceGroups } from "@/content/sources";
import { term } from "@/lib/locale";
import { repo } from "@/lib/site";
import { IconAction } from "./icon-action";
import { SourceList } from "./observatory";
import { SiteLink, TextLink, useLocale } from "./ui";

export const methodology = term("How we got here", "Como fizemos a pesquisa");
export const references = term("References", "Referências");
export const disclosure = term("Conty and this project", "A Conty e a pesquisa");
export const limitations = term("What we still need to check", "O que falta conferir");

export function Disclosure() {
  const lang = useLocale();
  return (
    <p>
      {
        term(
          "I founded Conty, where we help companies work with creators. If distribution becomes more valuable, my company could benefit. We use no private customer data here. We used AI to help write, translate and illustrate these pages, find sources and check the calculations.",
          "Fundei a Conty, que ajuda empresas a trabalhar com criadores. Se conquistar clientes ficar mais valioso, minha empresa pode ganhar com isso. Não usamos dados privados de clientes. Tivemos ajuda da IA pra buscar fontes, conferir contas, escrever, traduzir e ilustrar os textos.",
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
              "A ideia veio de comparar épocas diferentes e de ler os relatórios das empresas. Chegamos a cinco maneiras de testar o que pensamos. Ainda não fizemos esses testes e o texto não passou por revisão por pares.",
            )[lang]
          }
        </p>
        {essay && lang === "pt" && (
          <p>
            Revimos o texto em português para facilitar a leitura. A citação remete à versão
            original. As notas junto aos gráficos mostram o que conseguimos conferir depois
            da publicação.
          </p>
        )}
        <div className="link-row">
          <TextLink href="/questions">
            {term("See the five tests", "Ver as cinco respostas")[lang]}
          </TextLink>
          <IconAction
            href={`${repo}/blob/main/hypotheses.md`}
            label={term("Test details on GitHub", "Testes no GitHub")[lang]}
          />
        </div>
      </section>
      <section id="limitations">
        <h2>{limitations[lang]}</h2>
        {!essay && (
          <p>
            {
              term(
                "Employment by sector misses changes inside jobs. Streaming totals cannot tell us which creators gained an audience. Our examples use hypothetical costs and assume a store can choose one channel at a time.",
                "Os números por setor não mostram como as tarefas mudaram dentro de cada profissão. As horas assistidas não dizem quais criadores ganharam público. Nos exemplos, inventamos os custos e supomos que a loja só possa usar um canal de cada vez.",
              )[lang]
            }
          </p>
        )}
        {essay && (
          <>
            <p>
              {
                term(
                  "We keep the US and world employment estimates separate. Our Spotify figures measure playback per active account. The older catalogue estimates use different definitions, and the public YouTube report leaves the viewing period unclear.",
                  "Os números de emprego dos EUA e os do mundo vêm de pesquisas diferentes, por isso aparecem separados. No Spotify, calculamos as horas por conta ativa. As duas contagens antigas do catálogo não seguem a mesma regra. No caso do YouTube, o relatório público não diz de qual período é a audiência.",
                )[lang]
              }
            </p>
            <p>
              {
                term(
                  "Growth in electricity use cannot by itself establish how much additional demand efficiency created. The mathematics evaluation covers selected problems. A growing count of solved problems includes human work and older solutions that resurfaced.",
                  "Só pelo aumento no consumo de energia não dá pra saber quanto o ganho de eficiência estimulou o uso da IA. O teste de matemática usou uma seleção de problemas. A lista de soluções inclui a ajuda de pessoas e até respostas antigas que voltaram a aparecer.",
                )[lang]
              }
            </p>
          </>
        )}
        {essay && (
          <p>
            {
              term(
                "We still need primary sources for the Langley and geometry examples, who solved the problems counted in June, the meeting and its date, and the Starbucks valuation. The dialogue is a paraphrase. The coffee example alone can’t explain why a business gained value.",
                "Ainda estamos conferindo os relatos sobre Langley, o problema de geometria, os autores das soluções de junho, a data e os detalhes do encontro e o valor de mercado da Starbucks. A conversa foi recontada com outras palavras. A história do café, sozinha, não explica a valorização da empresa.",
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
              "We checked the published tables and repeated the calculations where records were public. The comparison with other shoppers’ most popular choice is ours. The proposed field test has yet to run.",
              "Conferimos as tabelas e, quando os dados eram públicos, refizemos as contas. Foi nossa a ideia de comparar a IA com um palpite no produto mais popular. O teste de compras ainda está no papel.",
            )[lang]
          }
        </p>
        <div className="link-row">
          <SiteLink href="/questions#agents" arrow>
            {term("The open question", "Nossa resposta até aqui")[lang]}
          </SiteLink>
          <IconAction
            href={`${source}/protocol.md`}
            label={
              term("Field test design on GitHub", "Como seria o teste, no GitHub")[lang]
            }
          />
        </div>
      </section>
      <section id="references">
        <h2>{references[lang]}</h2>
        <p>
          {
            term(
              "The links above lead to the evidence for each claim. The source notes include the survey questions, the limits of each comparison and our checks on the forecasts.",
              "Os links ao longo do texto levam às fontes. Lá dá pra ver as perguntas feitas aos participantes, o que a gente conferiu e até onde vai cada comparação.",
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
              "Pedro Del Valle fundou a Conty, que trabalha com criadores e pode ganhar com a valorização de quem ajuda a conquistar clientes. Não usamos dados privados de clientes. A IA ajudou a pesquisar, escrever, traduzir, programar e ilustrar. O texto ainda não passou por revisão por pares.",
            )[lang]
          }
        </p>
      </section>
    </div>
  );
}
