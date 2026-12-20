import { ChevronDown } from "lucide-react";
import { type Bilingual, type Locale, term } from "@/lib/locale";
import { draftRevision, repo } from "@/lib/site";
import ledger from "../../research/forecasts/ledger.json";
import { IconAction } from "./icon-action";
import { SectionLabel, SiteLink, useLocale } from "./ui";

const labels: Record<string, { name: Bilingual; slug: string }> = {
  services: {
    name: term(
      "Services’ share of global employment",
      "Parcela do emprego mundial em serviços",
    ),
    slug: "world-employment",
  },
  viewing: {
    name: term(
      "Netflix hours, top 100 named entries · first half",
      "Fatia dos 100 mais vistos na Netflix · 1º semestre",
    ),
    slug: "netflix-attention",
  },
  listening: {
    name: term(
      "Spotify hours per active account per month",
      "Horas por mês no Spotify por conta ativa",
    ),
    slug: "spotify-supply",
  },
  revenue: {
    name: term("eBay revenue per $100 sold", "Receita do eBay a cada US$ 100 vendidos"),
    slug: "ebay-distribution",
  },
  income: {
    name: term(
      "eBay operating income per $100 sold",
      "Lucro operacional do eBay a cada US$ 100 vendidos",
    ),
    slug: "ebay-distribution",
  },
};

function amount(value: string, unit: string, lang: Locale) {
  const num = lang === "pt" ? value.replace(".", ",") : value;
  if (unit === "USD/100") return lang === "pt" ? `US$ ${num}` : `$${num}`;
  if (unit === "percent") return `${num}%`;
  if (unit === "hours") return `${num} h`;
  throw new Error(`Unknown forecast unit ${unit}`);
}

export function Forecasts() {
  const lang = useLocale();
  return (
    <section
      className="forecast-register question-body"
      id="forecasts"
      aria-labelledby="forecast-title"
    >
      <SectionLabel>
        {term("Recorded 20 December 2026", "Registradas em 20 de dezembro de 2026")[lang]}
      </SectionLabel>
      <h2 id="forecast-title">
        {term("Our forecasts for 2027", "Previsões para 2027")[lang]}
      </h2>
      <p>
        {
          term(
            "We expect services to keep most jobs and big hits to keep roughly the same share of viewing. Here are the numbers we’ll check against the next full reports.",
            "A gente espera que mais da metade de quem trabalha no mundo continue no setor de serviços. Na Netflix, os grandes sucessos devem ficar com uma fatia parecida da audiência. Vamos conferir as contas quando saírem os dados de 2027.",
          )[lang]
        }
      </p>
      <table>
        <caption>
          {
            term(
              "The comparison year is 2025, except for Netflix, where we compare the first halves of 2026 and 2027. Each row links to its historical series.",
              "Comparamos 2027 com 2025. A exceção é a Netflix. Ali, comparamos os primeiros semestres de 2026 e 2027 e só contamos os títulos identificados pelo nome. Cada linha leva aos dados.",
            )[lang]
          }
        </caption>
        <thead>
          <tr>
            <th scope="col">{term("What we’re tracking", "O que acompanhamos")[lang]}</th>
            <th scope="col">{term("Last figure", "Último dado")[lang]}</th>
            <th scope="col">{term("Forecast", "Previsão")[lang]}</th>
          </tr>
        </thead>
        <tbody>
          {ledger.map((f) => {
            const label = labels[f.id];
            if (!label) throw new Error(`Missing label for ${f.id}`);
            return (
              <tr key={f.id} data-forecast={f.id}>
                <th scope="row">
                  <SiteLink href={`/data/${label.slug}`}>{label.name[lang]}</SiteLink>
                </th>
                <td>{amount(f.baseline, f.unit, lang)}</td>
                <td>{amount(f.estimate, f.unit, lang)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <details className="question-check">
        <summary>
          {term("How good are these estimates?", "Dá pra confiar nessas contas?")[lang]}
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <p>
          {
            term(
              "We carried forward the last five years’ pace for employment. For Netflix we averaged the same half of the previous two years. For Spotify and eBay we used the last three complete years in our data. Decimal places make the arithmetic easier to check. They don’t tell you how certain we are.",
              "Pra estimar a participação dos serviços no emprego, supusemos que ela vai continuar crescendo no ritmo médio dos últimos cinco anos. Na Netflix, usamos a média dos primeiros semestres dos dois anos anteriores. No Spotify e no eBay, a média dos três últimos anos completos da série. As casas decimais ajudam a conferir a conta. Não são uma medida de certeza.",
            )[lang]
          }
        </p>
        <p>
          {
            term(
              "We tried these rules on earlier periods. For employment our average miss was 0.50 percentage points across 28 comparisons. Simply repeating the last value missed by 0.89. Repeating the last value did better on average for Netflix in just two comparisons and tied on Spotify in three. The eBay series was too short for a trial run.",
              "Refizemos a conta para períodos anteriores. Em 28 comparações para o emprego, erramos em média 0,50 ponto percentual. Se repetíssemos o último dado, o erro seria de 0,89. Na Netflix, repetir o último dado deu um resultado melhor na média dos dois testes. No Spotify, houve empate na média dos três. A série do eBay ainda é curta demais pra testar.",
            )[lang]
          }
        </p>
        <p>
          {
            term(
              "We’ll publish both errors for each row. A change in these measures alone can’t tell us what AI caused.",
              "Pra cada previsão, vamos mostrar quanto erramos e quanto teríamos errado se tivéssemos repetido o último dado. Mesmo uma previsão certeira não diria quanto da mudança veio da IA.",
            )[lang]
          }
        </p>
      </details>
      <h3>{term("Shopping and family ties", "Compras e laços de família")[lang]}</h3>
      <p>
        {
          term(
            "In the next comparable US survey by the end of 2029, we expect more than 39% but less than half of adults to feel comfortable letting AI ",
            "Se a pesquisa americana se repetir até o fim de 2029, nossa aposta é que mais de 39% e menos da metade dos adultos vão se sentir à vontade pra deixar a IA ",
          )[lang]
        }
        <SiteLink href="/data/shopping-permission">
          {term("order within their rules", "comprar dentro de limites combinados")[lang]}
        </SiteLink>
        {
          term(
            ", still fewer than would accept recommendations. This measures comfort. Actual use could be lower.",
            ". A parcela que se sente à vontade com sugestões deve continuar maior. Quantas pessoas vão de fato deixar a IA comprar? A pesquisa não mede isso.",
          )[lang]
        }
      </p>
      <p>
        {
          term(
            "In the first comparable Brazilian survey released by the end of 2032, we expect at least four in five respondents to call ",
            "Se os próximos resultados da Pesquisa Mundial de Valores no Brasil saírem até o fim de 2032, esperamos que pelo menos quatro em cada cinco pessoas digam que ",
          )[lang]
        }
        <SiteLink href="/data/relationships-brazil">
          {term("family", "a família")[lang]}
        </SiteLink>
        {
          term(
            " very important. That can stay true even if a machine starts choosing the shop.",
            " é muito importante. Isso pode continuar valendo mesmo que uma máquina passe a escolher a loja.",
          )[lang]
        }
      </p>
      <div className="forecast-foot">
        <IconAction
          href={`${repo}/tree/${draftRevision}/research/forecasts`}
          label={
            term(
              "Forecasts, sources and scoring on GitHub",
              "Previsões, fontes e critérios no GitHub",
            )[lang]
          }
        />
        <p>
          {
            term(
              "If the surveys don’t return with the same questions, we’ll leave those calls open.",
              "Se as perguntas mudarem ou as pesquisas não se repetirem, as previsões ficam sem resposta.",
            )[lang]
          }
        </p>
      </div>
    </section>
  );
}
