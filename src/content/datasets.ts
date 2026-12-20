import type { ShareArt } from "@/lib/art";
import { listeningEstimate } from "@/lib/economics";
import { type Bilingual, term } from "@/lib/locale";
import type { Source } from "./sources";

export type Observation = {
  key: string;
  label: Bilingual;
  values: number[];
  comparison?: {
    start: number;
    end: number;
    unit: Bilingual;
    from: string;
    to: string;
    note: Bilingual;
  };
};
export type Dataset = {
  slug: string;
  image: ShareArt;
  original: string;
  topic: Bilingual;
  name: Bilingual;
  question: Bilingual;
  description: Bilingual;
  period: Bilingual;
  type: "line" | "columns" | "bars" | "stacked";
  x: Bilingual;
  series: Bilingual[];
  rows: Observation[];
  suffix: "%" | "×" | "";
  max: number;
  step: number;
  sources: Source[];
  method: Bilingual;
  limitations: Bilingual;
  calculation?: {
    title: Bilingual;
    periods: string[];
    rows: { label: Bilingual; values: number[] }[];
    note: Bilingual;
  };
};
const both = (text: string) => term(text, text);
function dated(key: string, ...values: number[]): Observation {
  return { key, label: both(key), values };
}
// Annual hours are from Spotify's 20-F filings. The user counts are quarter-end MAUs.
const listening2019 = listeningEstimate(73, [217, 232, 248, 271]);
const listening2025 = listeningEstimate(211, [678, 696, 713, 751]);
const listening = [listening2019, listening2025];
const spotifyRanges = [
  {
    key: "catalogue",
    label: term("Tracks in catalogue", "Faixas no catálogo"),
    comparison: {
      start: 50,
      end: 250,
      unit: term("million tracks", "milhões de faixas"),
      from: "2019",
      to: "2026-04",
      note: term("Over 50m to about 250m", "Mais de 50 mi para cerca de 250 mi"),
    },
  },
  {
    key: "users",
    label: term("Monthly active users", "Usuários ativos mensais"),
    comparison: {
      start: listening2019.quarterlyUsers[3],
      end: listening2025.quarterlyUsers[3],
      unit: term("million users", "milhões de usuários"),
      from: "2019-12",
      to: "2025-12",
      note: term("Year-end counts", "Fechamento de cada ano"),
    },
  },
  {
    key: "consumption",
    label: term("Monthly hours per user", "Horas mensais por usuário"),
    comparison: {
      start: listening2019.monthlyHours,
      end: listening2025.monthlyHours,
      unit: term("hours per user", "horas por usuário"),
      from: "2019",
      to: "2025",
      note: term("Estimated, including podcasts", "Estimativa, inclui podcasts"),
    },
  },
];
export const datasets: Dataset[] = [
  {
    slug: "us-employment",
    image: "history",
    original: "02-us-employment",
    topic: term("Employment", "Emprego"),
    name: term("Where Americans worked", "Onde os americanos trabalhavam"),
    question: term(
      "Where does labor move as production changes?",
      "Para onde vai o trabalho quando a produção muda?",
    ),
    description: term(
      "In 1820, seven in ten American workers worked in agriculture. By 1998, nearly three in four worked in services.",
      "Em 1820, sete em cada dez trabalhadores americanos estavam na agricultura. Em 1998, quase três em cada quatro trabalhavam nos serviços.",
    ),
    period: both("1820–1998"),
    type: "line",
    x: term("Year", "Ano"),
    series: [
      term("Services", "Serviços"),
      term("Industry", "Indústria"),
      term("Agriculture", "Agricultura"),
    ],
    suffix: "%",
    max: 80,
    step: 20,
    rows: [
      dated("1820", 15, 15, 70),
      dated("1870", 25.6, 24.4, 50),
      dated("1890", 37.8, 23.9, 38.3),
      dated("1913", 42.8, 29.7, 27.5),
      dated("1929", 49.5, 29.4, 21.1),
      dated("1938", 50.9, 31.2, 17.9),
      dated("1950", 53.5, 33.6, 12.9),
      dated("1973", 64.7, 31.2, 4.1),
      dated("1990", 71.5, 25.7, 2.8),
      dated("1998", 74, 23.4, 2.6),
    ],
    sources: ["maddison"],
    method: term(
      "The dots mark ten US estimates in Angus Maddison’s growth accounts. Each value is a sector’s share of total employment. Agriculture includes forestry and fishing. The lines connect observations at their actual dates.",
      "Os pontos marcam dez estimativas dos Estados Unidos nas contas de crescimento de Angus Maddison. Cada valor indica a participação do setor no emprego total. A agricultura inclui silvicultura e pesca. As linhas ligam observações nas datas correspondentes.",
    ),
    limitations: term(
      "These estimates cover one country and end in 1998. They cannot tell us how workers divided their time between tasks or what AI will do to employment.",
      "As estimativas cobrem um único país e terminam em 1998. Elas não mostram a divisão do tempo entre tarefas nem permitem prever o efeito da IA no emprego.",
    ),
  },
  {
    slug: "spotify-supply",
    image: "records",
    original: "01-spotify",
    topic: term("Supply & listening", "Oferta e consumo"),
    name: term("More music, the same 25 hours", "Mais música, as mesmas 25 horas"),
    question: term(
      "Does a larger catalogue translate into more time listening?",
      "Um catálogo maior leva as pessoas a ouvir por mais tempo?",
    ),
    description: term(
      "Spotify’s catalogue grew approximately fivefold. Estimated listening time per user stayed near 25 hours per month.",
      "O catálogo do Spotify cresceu cerca de cinco vezes. O consumo estimado por usuário ficou perto de 25 horas mensais.",
    ),
    period: both("2019–2026"),
    type: "bars",
    x: term("Indicator", "Indicador"),
    series: [term("Multiple of 2019 value", "Múltiplo do valor de 2019")],
    suffix: "×",
    max: 5,
    step: 1,
    rows: spotifyRanges.map((row) => ({
      ...row,
      values: [row.comparison.end / row.comparison.start],
    })),
    sources: [
      "spotify2019",
      "spotifyQ219",
      "spotifyQ319",
      "spotify2025",
      "spotifyQ425",
      "spotify2026",
    ],
    method: term(
      "Each bar compares one measure with its own 2019 value. The user count is a year-end snapshot. To estimate time per user, we divide annual streaming hours by 12 and then by the average of the four quarter-end counts of monthly active users.",
      "Cada barra compara uma medida com o próprio valor de 2019. A contagem de usuários é a do fim do ano. Para estimar o tempo por pessoa, dividimos as horas anuais de consumo por 12 e pela média dos usuários ativos mensais nos quatro fechamentos trimestrais.",
    ),
    calculation: {
      title: term(
        "How we calculated hours per user",
        "Como calculamos as horas por usuário",
      ),
      periods: ["2019", "2025"],
      rows: [
        {
          label: term(
            "Annual hours streamed (billions)",
            "Horas de consumo no ano (bilhões)",
          ),
          values: listening.map((d) => d.annualHours),
        },
        ...([0, 1, 2, 3] as const).map((q) => ({
          label: term(
            `Q${q + 1} monthly active users (millions)`,
            `Usuários ativos mensais no ${q + 1}º tri. (milhões)`,
          ),
          values: listening.map((d) => d.quarterlyUsers[q]),
        })),
        {
          label: term("Mean active users (millions)", "Média de usuários ativos (milhões)"),
          values: listening.map((d) => d.meanUsers),
        },
        {
          label: term("Monthly hours per user", "Horas mensais por usuário"),
          values: listening.map((d) => d.monthlyHours),
        },
      ],
      note: term(
        "Multiply billions of hours by 1,000 to match the user counts in millions. We round the monthly estimates to one decimal place before comparing them, as in the original figure.",
        "Multiplicamos os bilhões de horas por mil para usar a mesma escala dos usuários em milhões. Antes da comparação, arredondamos as horas mensais para uma casa decimal, como na figura original.",
      ),
    },
    limitations: term(
      "Catalogue counts are approximate and may include different types of tracks. The latest catalogue estimate is from April 2026. Users and listening hours end in 2025. Hours include podcasts. These are averages across users, not a panel of the same listeners.",
      "As estimativas do catálogo podem incluir tipos de faixas diferentes. A mais recente é de abril de 2026. Os dados de usuários e horas terminam em 2025. As horas incluem podcasts. As médias abrangem usuários diferentes ao longo do tempo.",
    ),
  },
  {
    slug: "youtube-attention",
    image: "world",
    original: "02-youtube",
    topic: term("Attention", "Atenção"),
    name: term("Who captures watch time?", "Quem concentra a audiência?"),
    question: term(
      "How much attention goes to the most watched videos?",
      "Quanto da atenção fica com os vídeos mais vistos?",
    ),
    description: term(
      "Omdia estimates that the most watched 1% of YouTube videos accounted for 91% of watch time.",
      "Segundo a Omdia, o 1% de vídeos mais vistos no YouTube concentrava 91% do tempo de exibição.",
    ),
    period: term("Reported January 2026", "Publicado em janeiro de 2026"),
    type: "stacked",
    x: term("Measure", "Medida"),
    series: [term("Top 1%", "1% mais visto"), term("Other 99%", "Outros 99%")],
    suffix: "%",
    max: 100,
    step: 25,
    rows: [
      {
        key: "videos",
        label: term("Share of videos", "Parcela dos vídeos"),
        values: [1, 99],
      },
      {
        key: "time",
        label: term("Share of watch time", "Parcela do tempo de exibição"),
        values: [91, 9],
      },
    ],
    sources: ["omdia"],
    method: term(
      "The first bar divides the estimated catalogue of 29 billion videos into the most watched 1% and all remaining videos. The second shows how the same groups divide total watch time. The remainder is 100% minus the top group’s share.",
      "A primeira barra separa o catálogo estimado de 29 bilhões de vídeos entre o 1% mais visto e o restante. A segunda mostra a divisão do tempo de exibição entre os mesmos grupos. A parcela restante é 100% menos a participação do primeiro grupo.",
    ),
    limitations: term(
      "Omdia dates the catalogue count to December 2025. Its public summary gives no exact window for watch time. We would need observations from comparable periods to establish a trend. A single creator can publish many videos.",
      "A Omdia data a contagem do catálogo em dezembro de 2025. Seu resumo público não informa o período exato de medição da audiência. Para identificar uma tendência, precisamos de observações em períodos comparáveis. Um criador pode publicar vários vídeos.",
    ),
  },
  {
    slug: "nvidia-data-centers",
    image: "energy",
    original: "nvidia-data-centers-2022-2026",
    topic: term("Infrastructure", "Infraestrutura"),
    name: term("NVIDIA data center revenue", "Receita de data centers da NVIDIA"),
    question: term(
      "How fast is spending on computing capacity growing?",
      "Em que ritmo cresce o investimento em computação?",
    ),
    description: term(
      "NVIDIA’s data center division reported roughly 28 times as much quarterly revenue in October 2026 as in October 2022.",
      "A receita trimestral da divisão de data centers da NVIDIA em outubro de 2026 foi cerca de 28 vezes a de outubro de 2022.",
    ),
    period: both("2022–2026"),
    type: "columns",
    x: term("October quarter", "Trimestre de outubro"),
    series: [term("Revenue (US$ billions)", "Receita (US$ bilhões)")],
    suffix: "",
    max: 125,
    step: 25,
    rows: [
      dated("2022", 3.83),
      dated("2023", 14.51),
      dated("2024", 30.8),
      dated("2025", 51.2),
      dated("2026", 107.6),
    ],
    sources: ["nvidiaArchive", "nvidia"],
    method: term(
      "The original figure compares NVIDIA’s reported data center revenue for the quarters ending in October. The years on the axis are calendar years. They correspond to fiscal Q3 of 2023 through 2027. Amounts are in billions of current US dollars.",
      "A figura original compara a receita da divisão de data centers da NVIDIA nos trimestres encerrados em outubro. Os anos no eixo são de calendário. Correspondem ao terceiro trimestre dos anos fiscais de 2023 a 2027. Os valores estão em bilhões de dólares correntes.",
    ),
    limitations: term(
      "One supplier’s revenue can change with prices, product mix and market share. It cannot measure total computing investment, capacity or the cost of an individual AI task.",
      "A receita de um fornecedor varia com preços, produtos e participação de mercado. Ela não mede o investimento total em computação, a capacidade instalada ou o custo de uma tarefa de IA.",
    ),
  },
  {
    slug: "erdos-problems",
    image: "mathematics",
    original: "erdos-2025-2026",
    topic: term("Discovery", "Descoberta"),
    name: term("Solved Erdős problems", "Problemas de Erdős resolvidos"),
    question: term(
      "How many problems in the catalogue have a recorded solution?",
      "Quantos problemas do catálogo têm solução registrada?",
    ),
    description: term(
      "The number of problems marked as solved rose from 397 to 586 in just under a year.",
      "O número de problemas classificados como resolvidos passou de 397 para 586 em pouco menos de um ano.",
    ),
    period: both("2025–2026"),
    type: "columns",
    x: term("Snapshot", "Registro"),
    series: [term("Problems marked as solved", "Problemas classificados como resolvidos")],
    suffix: "",
    max: 600,
    step: 150,
    rows: [
      { key: "2025-10-10", label: term("Oct 10, 2025", "10 out 2025"), values: [397] },
      { key: "2026-01-02", label: term("Jan 2, 2026", "2 jan 2026"), values: [451] },
      { key: "2026-07-01", label: term("Jul 1, 2026", "1 jul 2026"), values: [553] },
      { key: "2026-08-05", label: term("Aug 5, 2026", "5 ago 2026"), values: [565] },
      { key: "2026-10-05", label: term("Oct 5, 2026", "5 out 2026"), values: [586] },
    ],
    sources: ["erdos", "snapshots"],
    method: term(
      "These five snapshots reproduce counts from the project’s original figure, credited to Papex using Internet Archive records. Each column shows all entries classified as solved on that date. Time between snapshots varies.",
      "Os cinco registros reproduzem a contagem da figura original do projeto, atribuída à Papex com base no Internet Archive. Cada coluna mostra todas as entradas classificadas como resolvidas naquela data. Os intervalos variam.",
    ),
    limitations: term(
      "The catalogue grew from 1,080 to 1,221 entries. It includes human work, AI contributions and rediscovered solutions. These counts cannot isolate the effect of AI or verify the separate attribution figures in the article.",
      "O catálogo cresceu de 1.080 para 1.221 entradas. Inclui trabalho humano, contribuições de IA e soluções redescobertas. A contagem não isola o efeito da IA nem verifica as estimativas de autoria citadas no artigo.",
    ),
  },
  {
    slug: "astra-mathematics",
    image: "discovery",
    original: "astra-persistencia",
    topic: term("Model evaluation", "Avaliação de modelos"),
    name: term("More time on a math problem", "Mais tempo para um problema"),
    question: term(
      "How much can additional time change a model’s score?",
      "Quanto tempo adicional pode mudar a pontuação de um modelo?",
    ),
    description: term(
      "In this test, the same model scored 11.2 percentage points higher in persistent mode.",
      "Nesse teste, a pontuação do mesmo modelo foi 11,2 pontos percentuais maior no modo persistente.",
    ),
    period: term("December 2026", "Dezembro de 2026"),
    type: "bars",
    x: term("Setting", "Configuração"),
    series: [term("Evaluation score", "Pontuação na avaliação")],
    suffix: "%",
    max: 100,
    step: 25,
    rows: [
      { key: "max", label: term("Maximum effort", "Esforço máximo"), values: [67.3] },
      {
        key: "persistent",
        label: term("Persistent mode, up to 24 hours", "Modo persistente, até 24 horas"),
        values: [78.5],
      },
    ],
    sources: ["astra"],
    method: term(
      "The original figure reports OpenAI’s internal evaluation of GPT-6.3 Astra on selected research problems. Subtracting the maximum-effort score from the persistent score gives the difference in percentage points.",
      "A figura original apresenta uma avaliação interna da OpenAI com o GPT-6.3 Astra em problemas de pesquisa selecionados. A diferença em pontos percentuais é a pontuação no modo persistente menos a obtida com esforço máximo.",
    ),
    limitations: term(
      "The two settings differ in more than elapsed time. The project has not independently replicated the evaluation. It covers a selected set of problems and cannot measure progress in mathematics as a whole.",
      "As configurações diferem em outros aspectos além do tempo. O projeto ainda não reproduziu a avaliação de forma independente. O conjunto selecionado não permite medir o progresso de toda a matemática.",
    ),
  },
];
export function datasetBySlug(slug: string) {
  return datasets.find((d) => d.slug === slug);
}
