import type { ShareArt } from "@/lib/art";
import { type Bilingual, term } from "@/lib/locale";
import facts from "../../research/series.json";
import { decisionStudies } from "./agency";
import type { Source } from "./sources";

export type Observation = {
  key: string;
  label: Bilingual;
  values: number[];
};

export type Dataset = {
  slug: string;
  image: ShareArt;
  audit: string;
  topic: Bilingual;
  name: Bilingual;
  question: Bilingual;
  description: Bilingual;
  period: Bilingual;
  type: "line" | "columns" | "bars" | "interval" | "distribution";
  x: Bilingual;
  legend: Bilingual;
  series: Bilingual[];
  rows: Observation[];
  suffix: "%" | "";
  min?: number;
  max: number;
  step: number;
  decimals?: number;
  sources: Source[];
  method: Bilingual;
  limitations: Bilingual;
  calculation?: {
    title: Bilingual;
    index: Bilingual;
    periods: string[];
    rows: { label: Bilingual; values: number[] }[];
    note: Bilingual;
  };
};

const both = (text: string) => term(text, text);
const year = term("Year", "Ano");
const halfYear = term("Half-year", "Semestre");
const sectors = [
  term("Services", "Serviços"),
  term("Industry", "Indústria"),
  term("Agriculture", "Agricultura"),
];
const limits = [
  term("Lower 95% limit", "Limite inferior de 95%"),
  term("Upper 95% limit", "Limite superior de 95%"),
];

function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error("Missing verified observation");
  return value;
}

function dated(key: string, ...values: number[]): Observation {
  return { key, label: both(key), values };
}

function sectorRows(rows: typeof facts.world) {
  return rows.map((r) => dated(r.year, r.services, r.industry, r.agriculture));
}

function semester(period: string) {
  const [y, h] = period.split("H");
  return term(`H${h} ${y}`, `${h}º sem. ${y}`);
}

function month(period: string) {
  const [y, m] = period.split("-");
  const i = Number(m) - 1;
  const en = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[i];
  const pt = "jan fev mar abr mai jun jul ago set out nov dez".split(" ")[i];
  return term(`${en} ${y}`, `${pt} ${y}`);
}

function interval(
  key: string,
  names: Record<string, Bilingual>,
  r: { estimate: number; low: number; high: number },
): Observation {
  const label = names[key];
  if (!label) throw new Error(`Unrecognized comparison ${key}`);
  return { key, label, values: [r.estimate, r.low, r.high] };
}

const reviewRules = {
  "arm-mean": term("Group average", "Média do grupo"),
  zero: term("Assume zero", "Atribuir zero"),
  drop: term("Omit missing cases", "Excluir casos sem registro"),
};
const comparisons = {
  "1": term("Bot vs. no service", "Robô vs. sem atendimento"),
  "2": term("Bot vs. human", "Robô vs. pessoa"),
  "3": term("Bot + human vs. no service", "Dupla vs. sem atendimento"),
  "4": term("Bot + human vs. human", "Dupla vs. pessoa"),
};
const adGroups = {
  Half: term("Half the slots on average", "Metade dos espaços, em média"),
  Full: term("All slots", "Todos os espaços"),
};
const answers = new Map([
  ["yes", term("Yes", "Sim")],
  ["no", term("No", "Não")],
  ["unsure", term("Not sure", "Sem certeza")],
]);

export const datasets: Dataset[] = [
  {
    slug: "world-employment",
    image: "world",
    audit: "work/WDI.md",
    topic: term("Jobs worldwide", "Emprego no mundo"),
    name: term("Where the world works", "Onde o mundo trabalha"),
    question: term(
      "How many jobs are in services?",
      "Qual é o peso dos serviços no emprego?",
    ),
    description: term(
      "In 1991, about one worker in three worked in services. By 2025, it was one in two.",
      "Em 1991, uma em cada três pessoas ocupadas no mundo trabalhava no setor de serviços. Em 2025, era uma em cada duas.",
    ),
    period: both("1991–2025"),
    type: "line",
    x: year,
    legend: term("Share of world employment", "Participação no emprego mundial"),
    series: sectors,
    suffix: "%",
    decimals: 1,
    max: 60,
    step: 15,
    rows: sectorRows(facts.world),
    sources: ["agriculture", "industry", "services", "iloModel"],
    method: term(
      "The ILO estimates employment by the main activity of the employer. We used the World Bank’s world totals for all 35 years and checked every value against a second export. The chart rounds each share separately.",
      "A OIT classifica o emprego pela atividade principal do empregador. Usamos os totais mundiais publicados pelo Banco Mundial para 35 anos e conferimos cada valor em uma segunda exportação. O gráfico arredonda cada parcela separadamente.",
    ),
    limitations: term(
      "The ILO fills gaps with model estimates and revises past years. An accountant can go from checking receipts to advising clients without changing sectors. This chart would miss that shift.",
      "A OIT estima valores ausentes e revisa anos anteriores. Uma contadora pode trocar a conferência de recibos pela orientação a clientes e continuar no mesmo setor. A mudança passaria despercebida aqui.",
    ),
  },
  {
    slug: "us-employment",
    image: "history",
    audit: "historical/README.md",
    topic: term("US employment", "Emprego nos EUA"),
    name: term("Where Americans worked", "Onde os americanos trabalhavam"),
    question: term(
      "Where did people work as production changed?",
      "Para onde foi o trabalho quando a produção mudou?",
    ),
    description: term(
      "In 1820, seven in ten American workers worked in agriculture. By 1998, nearly three in four worked in services.",
      "Em 1820, sete em cada dez trabalhadores americanos estavam na agricultura. Em 1998, quase três em cada quatro trabalhavam nos serviços.",
    ),
    period: both("1820–1998"),
    type: "line",
    x: year,
    legend: term("Share of US employment", "Participação no emprego dos EUA"),
    series: sectors,
    suffix: "%",
    max: 80,
    step: 20,
    rows: sectorRows(facts.us),
    sources: ["maddison"],
    method: term(
      "The dots mark ten US estimates in Angus Maddison’s growth accounts. We checked all 30 entries against his table. Agriculture includes forestry and fishing. The spacing reflects the years between observations.",
      "Os pontos marcam dez estimativas dos Estados Unidos nas contas de Angus Maddison. Conferimos os 30 valores na tabela original. A agricultura inclui silvicultura e pesca. A distância entre os pontos reflete os anos entre as observações.",
    ),
    limitations: term(
      "These estimates cover one country and end in 1998. They cannot tell us how workers divided their time between tasks or what AI will do to employment.",
      "As estimativas cobrem um único país e terminam em 1998. Elas não mostram a divisão do tempo entre tarefas nem permitem prever o efeito da IA no emprego.",
    ),
  },
  {
    slug: "developer-time",
    image: "ambition",
    audit: "work/METR.md",
    topic: term("Time with AI", "Tempo com IA"),
    name: term("When AI took more time", "Quando a IA custou tempo"),
    question: term(
      "Did AI save experienced developers time?",
      "A IA poupou tempo de programadores experientes?",
    ),
    description: term(
      "In early 2025, 16 developers worked on projects they knew well. They took an estimated 18.8% longer on tasks where they could use AI. We reproduced the result from 246 completed tasks.",
      "No início de 2025, 16 programadores trabalharam em projetos que conheciam bem. Nas tarefas em que podiam usar IA, levaram cerca de 18,8% mais tempo. Reproduzimos a estimativa com as 246 tarefas concluídas.",
    ),
    period: term("Early 2025", "Início de 2025"),
    type: "interval",
    x: term("Missing review time", "Tempo de revisão ausente"),
    legend: term(
      "Time with AI allowed, by treatment of missing review times",
      "Tempo com IA permitida, por tratamento de revisões sem registro",
    ),
    series: [term("Time change", "Variação do tempo"), ...limits],
    suffix: "%",
    min: -10,
    max: 50,
    step: 10,
    rows: facts.metr.map((r) => interval(r.rule, reviewRules, r)),
    sources: ["metr", "metrData", "metrUpdate"],
    method: term(
      "METR randomly allowed AI on some tasks. We adjusted log duration for the developer’s forecast without AI and converted the result back to a percentage. The first row fills missing review times with the group average. The others test zero and omission. Each line shows a 95% interval using METR’s HC3 method.",
      "A METR sorteou as tarefas em que o uso de IA seria permitido. Ajustamos o logaritmo do tempo pela previsão do programador sem IA e convertemos o resultado em percentual. Para as revisões sem tempo registrado, testamos a média do grupo, zero e a exclusão do caso. As linhas mostram intervalos de 95% pelo método HC3 da METR.",
    ),
    limitations: term(
      "The paper mentions 27 tasks awaiting review. The public file has 16 missing review times. We followed the released code for those 16. All rows use the same experiment, with self-reported times and tools available then. The last row covers 230 tasks.",
      "O artigo menciona 27 tarefas à espera de revisão. O arquivo público traz 16 tempos de revisão em branco. Seguimos o código publicado para esses 16 casos. As três linhas usam o mesmo experimento, os tempos declarados pelos participantes e as ferramentas da época. A última inclui 230 tarefas.",
    ),
  },
  {
    slug: "spotify-supply",
    image: "records",
    audit: "spotify/README.md",
    topic: term("Listening time", "Tempo de escuta"),
    name: term("About 25 hours a month", "Cerca de 25 horas por mês"),
    question: term(
      "As Spotify grew, did each account listen longer?",
      "Com o crescimento do Spotify, cada conta ouviu mais?",
    ),
    description: term(
      "Spotify went from 73 billion hours of playback in 2019 to 211 billion in 2025. Monthly listening per active account stayed between 24.3 and 25.1 hours.",
      "O Spotify passou de 73 bilhões de horas de reprodução em 2019 para 211 bilhões em 2025. Por conta ativa, a média mensal variou de 24,3 a 25,1 horas.",
    ),
    period: both("2019–2025"),
    type: "line",
    x: year,
    legend: term(
      "Spotify · Monthly hours per active account",
      "Spotify · Horas mensais por conta ativa",
    ),
    series: [term("Hours per account", "Horas por conta")],
    suffix: "",
    max: 30,
    step: 5,
    rows: facts.spotify.map((r) => dated(r.year, r.monthly)),
    sources: ["spotify2019", "spotify2025", "spotifyQ425", "spotifyFinancials"],
    method: term(
      "We divided annual playback hours by 12 and by the average number of monthly active accounts at four quarter ends. We checked all seven totals and 28 account counts against Spotify’s filings and investor reports.",
      "Dividimos as horas anuais de reprodução por 12 e pela média de contas ativas mensais no fim de cada trimestre. Conferimos os sete totais e as 28 contagens nas declarações do Spotify e nos relatórios aos investidores.",
    ),
    calculation: {
      title: term("How we estimated listening time", "Como estimamos o tempo de escuta"),
      index: year,
      periods: facts.spotify.map((d) => d.year),
      rows: [
        {
          label: term("Annual hours (billions)", "Horas anuais (bilhões)"),
          values: facts.spotify.map((d) => d.annualHours),
        },
        ...[0, 1, 2, 3].map((q) => ({
          label: term(
            `Q${q + 1} active accounts (millions)`,
            `Contas ativas no ${q + 1}º tri. (milhões)`,
          ),
          values: facts.spotify.map((d) => required(d.quarterly[q])),
        })),
        {
          label: term(
            "Mean active accounts (millions)",
            "Média de contas ativas (milhões)",
          ),
          values: facts.spotify.map((d) => d.mean),
        },
        {
          label: term("Monthly hours per account", "Horas mensais por conta"),
          values: facts.spotify.map((d) => d.monthly),
        },
      ],
      note: term(
        "Multiply annual hours in billions by 1,000 to match accounts in millions. Round the result once, to a tenth of an hour.",
        "Multiplicamos as horas anuais em bilhões por mil para usar a mesma unidade das contas em milhões. Arredondamos apenas o resultado, para um décimo de hora.",
      ),
    },
    limitations: term(
      "The totals include podcasts and background playback. One person can have several accounts. Spotify rounds the totals and the four snapshots miss changes within each quarter. Small differences are hard to interpret.",
      "Os totais incluem podcasts e reprodução em segundo plano. Uma pessoa pode ter várias contas. O Spotify arredonda os totais e os quatro registros não captam as variações dentro do trimestre. Diferenças pequenas são difíceis de interpretar.",
    ),
  },
  {
    slug: "netflix-attention",
    image: "cover",
    audit: "netflix/README.md",
    topic: term("Netflix viewing", "Audiência da Netflix"),
    name: term("Who gets the viewing hours?", "Quem fica com as horas de audiência?"),
    question: term(
      "Does the top of the list keep getting bigger?",
      "Os mais vistos ganham cada vez mais espaço?",
    ),
    description: term(
      "The top 100 entries took 19.00% of listed hours in the first half of 2025, rose to 20.38% in the second half and returned to 19.07% in early 2026.",
      "As 100 produções mais vistas ficaram com 19,00% das horas listadas no primeiro semestre de 2025. A fatia foi a 20,38% no segundo semestre e voltou a 19,07% na primeira metade de 2026.",
    ),
    period: term("H2 2023 – H1 2026", "2º sem. 2023 – 1º sem. 2026"),
    type: "line",
    x: halfYear,
    legend: term(
      "Netflix · Share of individually listed hours",
      "Netflix · Parcela das horas listadas por título",
    ),
    series: [term("Top 100", "100 mais vistos"), term("Top 1%", "1% mais visto")],
    suffix: "%",
    max: 30,
    step: 5,
    rows: facts.netflix.map((r) => ({
      key: r.period,
      label: semester(r.period),
      values: [r.top, r.percentile],
    })),
    sources: ["netflixFirst", "netflixLast"],
    method: term(
      "We ranked individual rows in Netflix’s six global reports by hours watched, combining films and shows. Each half-year we divided the hours of the top 100 and the top 1% by all listed hours. We rounded the number of entries in the top 1% up.",
      "Ordenamos as linhas individuais dos seis relatórios globais da Netflix por horas assistidas, reunindo filmes e séries. Em cada semestre, dividimos as horas dos 100 mais vistos e do 1% mais visto pelo total das linhas individuais. Arredondamos para cima a quantidade de linhas do grupo de 1%.",
    ),
    calculation: {
      title: term("Check the two shares", "Conferir as duas parcelas"),
      index: halfYear,
      periods: facts.netflix.map((d) => d.period),
      rows: [
        {
          label: term("Listed entries", "Linhas individuais"),
          values: facts.netflix.map((d) => d.entries),
        },
        {
          label: term("Listed hours", "Horas listadas"),
          values: facts.netflix.map((d) => d.namedHours),
        },
        {
          label: term("Top 100 hours", "Horas dos 100 mais vistos"),
          values: facts.netflix.map((d) => d.topHours),
        },
        {
          label: term("Top 1% entries", "Linhas no grupo de 1%"),
          values: facts.netflix.map((d) => d.percentileCount),
        },
        {
          label: term("Top 1% hours", "Horas do grupo de 1%"),
          values: facts.netflix.map((d) => d.percentileHours),
        },
      ],
      note: term(
        "In H1 2026 the top 1% consisted of 174 entries. The top 100 belong to both groups. Adding the two shares would count their hours twice.",
        "No primeiro semestre de 2026, o grupo de 1% reuniu 174 linhas. As 100 mais vistas aparecem nos dois grupos. Somar as parcelas contaria essas horas duas vezes.",
      ),
    },
    limitations: term(
      "Netflix rounds hours and lists seasons separately. We excluded grouped entries from every period. Including them in the denominator for H1 2026 would lower the top 100 share to 18.91%. A single creator can appear many times. Six periods cannot tell us what caused the swings.",
      "A Netflix arredonda as horas e separa as temporadas. Excluímos linhas agrupadas de todos os semestres. Se entrassem no denominador no início de 2026, a fatia dos 100 mais vistos cairia para 18,91%. Um criador pode aparecer várias vezes. Seis semestres não explicam a causa da oscilação.",
    ),
  },
  {
    slug: "shopping-agents",
    image: "shop",
    audit: "aces/README.md",
    topic: term("AI shopping", "Compras por IA"),
    name: term("The store’s pick", "A escolha da loja"),
    question: term(
      "Will an AI shopper take the store’s word for it?",
      "Uma IA que compra por você segue a indicação da loja?",
    ),
    description: term(
      "Imagine a product with a 10% chance of being chosen. In a simulated store, an “Overall Pick” badge raised its estimated chance to between 19.9% and 42.6%, depending on the AI model.",
      "Imagine um produto com 10% de chance de ser escolhido. Em uma loja simulada, o selo de recomendação da loja levou a chance estimada para algo entre 19,9% e 42,6%, conforme o modelo de IA.",
    ),
    period: term("August 2025", "Agosto de 2025"),
    type: "bars",
    x: term("Scenario", "Cenário"),
    legend: term("Modelled chance of selection", "Probabilidade estimada de escolha"),
    series: [term("Selection probability", "Probabilidade de escolha")],
    suffix: "%",
    max: 50,
    step: 10,
    rows: [
      {
        key: "base",
        label: term("Assumed chance without badge", "Hipótese sem selo"),
        values: [required(facts.aces[0]).baseline],
      },
      ...facts.aces.map((r) => dated(r.model, r.probability)),
    ],
    sources: ["aces", "acesTables"],
    method: term(
      "The researchers randomized badges and positions in eight-product displays. We reproduced their example from the three August coefficients, keeping everything else fixed. The starting 10% is an assumption. The other bars estimate the chance with the badge.",
      "Os autores sortearam os selos e as posições em telas com oito produtos. Reproduzimos o exemplo com os três coeficientes de agosto, mantendo o restante fixo. Os 10% de partida são uma hipótese. As outras barras estimam a chance com o selo.",
    ),
    limitations: term(
      "The models picked from screenshots. Nobody paid or returned anything. The effect weakened when the instructions emphasized price. We checked the paper’s tables and arithmetic. We did not rerun the models.",
      "Os modelos escolheram a partir de imagens da loja. Ninguém pagou ou devolveu um produto. O efeito diminuiu quando o pedido priorizou preço. Conferimos as tabelas e as contas do artigo, sem repetir as chamadas aos modelos.",
    ),
  },
  {
    slug: "shopping-support",
    image: "choice",
    audit: "presale/README.md",
    topic: term("Sales support", "Atendimento"),
    name: term("Who answers before a sale?", "Quem responde antes da venda?"),
    question: term(
      "What changes when a chatbot answers shoppers?",
      "O que muda quando um robô responde ao cliente?",
    ),
    description: term(
      "When shoppers would otherwise see a message that help was unavailable, a chatbot raised the chance of an order by an estimated 1.31 percentage points. The comparison with a human was inconclusive.",
      "Quando a alternativa era um aviso de atendimento indisponível, o robô aumentou a chance de pedido em cerca de 1,31 ponto percentual. A comparação com um atendente foi inconclusiva.",
    ),
    period: term("2023 main experiment", "Experimento principal de 2023"),
    type: "interval",
    x: term("Support comparison", "Comparação de atendimento"),
    legend: term(
      "Change in order probability, percentage points",
      "Variação na chance de pedido, em pontos percentuais",
    ),
    series: [term("Change (pp)", "Variação (p.p.)"), ...limits],
    suffix: "",
    min: -1,
    max: 3,
    step: 1,
    rows: facts.presale.map((r) => interval(r.column, comparisons, r)),
    sources: ["presale"],
    method: term(
      "One online retailer randomized support for shoppers who asked for help. We checked the four comparisons in appendix C and converted the effects to percentage points. Each line shows an approximate 95% interval, using the estimate plus or minus 1.96 standard errors.",
      "Uma loja online sorteou o tipo de atendimento para clientes que pediram ajuda. Conferimos as quatro comparações do apêndice C e convertemos os efeitos em pontos percentuais. Cada linha mostra um intervalo aproximado de 95%, pela estimativa mais ou menos 1,96 erro padrão.",
    ),
    limitations: term(
      "Customers made their own purchases. Only the first comparison has full sample details. Groups can overlap. We had no transaction logs. This is a working paper and three authors worked for or advised the retailer.",
      "Os clientes decidiram as compras. Só a primeira comparação detalha toda a amostra. Os grupos podem se sobrepor. Não tivemos acesso às transações. O trabalho é preliminar e três autores trabalharam para a loja ou prestaram consultoria.",
    ),
  },
  {
    slug: "ebay-distribution",
    image: "shop",
    audit: "ebay/README.md",
    topic: term("Platform revenue", "Receita da plataforma"),
    name: term("What does eBay keep?", "Quanto fica com o eBay?"),
    question: term(
      "Does collecting more revenue mean earning more profit?",
      "Receber mais por venda significa lucrar mais?",
    ),
    description: term(
      "For every $100 bought on eBay, net revenue went from $13.77 in 2024 to $13.94 in 2025. Operating income went the other way, from $3.10 to $2.86.",
      "A cada US$ 100 em compras no eBay, a receita líquida passou de US$ 13,77 em 2024 para US$ 13,94 em 2025. O lucro operacional fez o caminho inverso, de US$ 3,10 para US$ 2,86.",
    ),
    period: both("2022–2025"),
    type: "line",
    x: year,
    legend: term(
      "Share of gross merchandise volume",
      "Parcela do valor bruto de transações",
    ),
    series: [
      term("Net revenue", "Receita líquida"),
      term("Operating income", "Lucro operacional"),
    ],
    suffix: "%",
    max: 16,
    step: 4,
    rows: facts.ebay.map((r) => dated(r.year, r.take, r.operating)),
    sources: ["ebay2024", "ebay2025"],
    method: term(
      "We divided net revenue and operating income separately by gross merchandise volume (GMV). The first ratio matches eBay’s reported take rate in all four years. Both lines use the same denominator.",
      "Dividimos a receita líquida e o lucro operacional, separadamente, pelo valor bruto de transações (GMV). A primeira razão coincide com a taxa publicada pelo eBay nos quatro anos. As duas linhas usam o mesmo denominador.",
    ),
    calculation: {
      title: term("Check the annual accounts", "Conferir as contas anuais"),
      index: year,
      periods: facts.ebay.map((d) => d.year),
      rows: [
        { label: both("GMV (US$ m)"), values: facts.ebay.map((d) => d.volume) },
        {
          label: term("Net revenue (US$ m)", "Receita líquida (US$ mi)"),
          values: facts.ebay.map((d) => d.netRevenue),
        },
        {
          label: term("Operating income (US$ m)", "Lucro operacional (US$ mi)"),
          values: facts.ebay.map((d) => d.operatingIncome),
        },
        {
          label: term("Reported take rate (%)", "Taxa publicada (%)"),
          values: facts.ebay.map((d) => d.take),
        },
      ],
      note: term(
        "Amounts in millions of current US dollars. GMV includes tax and shipping, before adjustments for returns and cancellations.",
        "Valores em milhões de dólares correntes. O GMV inclui impostos e frete, antes de ajustes por devoluções e cancelamentos.",
      ),
    },
    limitations: term(
      "Revenue includes advertising and other services. Costs and one-off charges affect operating income. We cannot see how much an individual seller paid, the seller’s cost of production or which sales the platform made possible.",
      "A receita inclui publicidade e outros serviços. Custos e despesas pontuais afetam o lucro operacional. Os dados não mostram quanto cada vendedor pagou, quanto custou produzir ou quais vendas só aconteceram por causa da plataforma.",
    ),
  },
  {
    slug: "creator-purchases",
    image: "race",
    audit: "creators/README.md",
    topic: term("Creator influence", "Influência de criadores"),
    name: term("A post before a purchase", "Um post antes da compra"),
    question: term(
      "How many people remember buying something after seeing a creator post about it?",
      "Quantas pessoas lembram de comprar algo depois de ver um criador falar do produto?",
    ),
    description: term(
      "In a US survey, 30% of adults who used social media said they had bought something after seeing a creator post about it. Would they have bought it anyway?",
      "Nos Estados Unidos, 30% dos adultos que usavam redes sociais disseram já ter comprado algo depois de ver um criador falar do produto. Teriam comprado mesmo assim?",
    ),
    period: term("July 2022", "Julho de 2022"),
    type: "bars",
    x: term("Answer", "Resposta"),
    legend: term("US adults using social media", "Adultos que usam redes sociais nos EUA"),
    series: [term("Weighted share", "Parcela ponderada")],
    suffix: "%",
    max: 100,
    step: 25,
    rows: facts.creators.map((r) => ({
      key: r.response,
      label: required(answers.get(r.response)),
      values: [r.share],
    })),
    sources: ["pew", "pewReport"],
    method: term(
      "Pew Research Center asked 4,628 adult social media users whether they had ever made such a purchase. We checked the weighted shares against question ONLSHOP4. Pew rounded the values and reported fewer than 0.5% without an answer.",
      "O Pew Research Center perguntou a 4.628 adultos que usavam redes sociais se já tinham feito esse tipo de compra. Conferimos os percentuais ponderados na pergunta ONLSHOP4. O instituto arredondou os valores e registrou menos de 0,5% sem resposta.",
    ),
    limitations: term(
      "The question asks about memory. It cannot establish that the post caused a sale, that the creator was paid or that a second post would work. The published margin of error for the full survey does not apply to this subgroup.",
      "A pergunta depende da memória. Ela não permite saber se o post gerou a venda, se o criador recebeu ou se uma segunda publicação funcionaria. A margem de erro da pesquisa completa não vale para esse recorte.",
    ),
  },
  {
    slug: "advertising-frequency",
    image: "race",
    audit: "yahoo/README.md",
    topic: term("Ad frequency", "Frequência de anúncios"),
    name: term("What did another ad add?", "Quanto rendeu mais um anúncio?"),
    question: term(
      "What can a test tell us about repeating an ad?",
      "O que um teste revela sobre repetir um anúncio?",
    ),
    description: term(
      "In a two-week experiment, the retailer sold an estimated $0.48 more per exposed customer at full intensity and $0.22 more at half intensity. Both comparisons use the same control group.",
      "Em duas semanas, uma loja vendeu cerca de US$ 0,48 a mais por cliente exposto com a campanha completa e US$ 0,22 a mais com metade da frequência. As duas estimativas usam o mesmo grupo de controle.",
    ),
    period: term("US · 2010", "EUA · 2010"),
    type: "interval",
    x: term("Retailer ads", "Anúncios da loja"),
    legend: term(
      "Estimated extra sales per exposed customer (US$)",
      "Vendas adicionais por cliente exposto (US$)",
    ),
    series: [term("Sales change (US$)", "Variação (US$)"), ...limits],
    suffix: "",
    decimals: 3,
    min: -0.25,
    max: 1,
    step: 0.25,
    rows: facts.yahoo.map((r) => interval(r.arm, adGroups, r)),
    sources: ["adStudy", "adCompanion"],
    method: term(
      "Yahoo randomly filled half or all of the experimental slots with retailer ads. The control saw Yahoo Search ads. We checked the published estimates for 1,714,704 people shown at least one experimental ad of either kind. Lines show approximate 95% intervals, using the estimate plus or minus 1.96 robust standard errors.",
      "O Yahoo sorteou quem veria os anúncios da loja em metade ou em todos os espaços do teste. O controle viu anúncios do Yahoo Search. Conferimos as estimativas para 1.714.704 pessoas expostas a pelo menos um anúncio do teste. As linhas mostram intervalos aproximados de 95%, pela estimativa mais ou menos 1,96 erro padrão robusto.",
    ),
    limitations: term(
      "The study could not establish the extra gain from doubling frequency. It measured sales at one retailer, with no creator partnerships or profit data. Yahoo employed the researchers and funded the study. Individual records were unavailable.",
      "O estudo não conseguiu determinar o ganho extra de dobrar a frequência. Mediu vendas de uma loja, sem dados de lucro ou parcerias com criadores. O Yahoo empregava os pesquisadores e financiou o estudo. Os registros individuais não estão disponíveis.",
    ),
  },
  {
    slug: "o3-prices",
    image: "energy",
    audit: "cost/README.md",
    topic: term("Price of AI", "Preço da IA"),
    name: term("A price cut for the same model", "O mesmo modelo por um preço menor"),
    question: term(
      "What changed on the bill for a million tokens?",
      "Quanto mudou a conta de um milhão de tokens?",
    ),
    description: term(
      "In June 2025, OpenAI cut both standard token prices for o3 by 80%. A million output tokens went from $40 to $8.",
      "Em junho de 2025, a OpenAI reduziu em 80% os preços padrão do o3. Um milhão de tokens de saída passou de US$ 40 para US$ 8.",
    ),
    period: term("April and June 2025", "Abril e junho de 2025"),
    type: "bars",
    x: term("Price quote", "Preço anunciado"),
    legend: term(
      "o3 · US dollars per million text tokens",
      "o3 · Dólares por milhão de tokens de texto",
    ),
    series: [term("Uncached input", "Entrada sem cache"), term("Output", "Saída")],
    suffix: "",
    max: 40,
    step: 10,
    rows: facts.o3.map((r) => ({
      key: r.period,
      label: month(r.period),
      values: [r.inputPrice, r.outputPrice],
    })),
    sources: ["o3April", "o3June", "o3Model"],
    method: term(
      "We checked the April price table against the June 10 announcement and the API documentation. Both quotes refer to the standard o3 model. We kept uncached input and output separate and checked each percentage change.",
      "Conferimos a tabela de abril, o anúncio de 10 de junho e a documentação da API. Os preços se referem à versão padrão do o3. Separamos a entrada sem cache da saída e conferimos a queda em cada tarifa.",
    ),
    limitations: term(
      "OpenAI said the model stayed the same. We did not retest quality. A task can take several attempts, extra tools and a person’s time. These historical quotes cover only the tokens.",
      "Segundo a OpenAI, o modelo continuou o mesmo. Não testamos a qualidade. Uma tarefa pode exigir várias tentativas, outras ferramentas e o tempo de uma pessoa. Esses preços históricos cobrem só os tokens.",
    ),
  },
  {
    slug: "nvidia-data-centers",
    image: "energy",
    audit: "work/NVIDIA.md",
    topic: term("Infrastructure", "Infraestrutura"),
    name: term("NVIDIA data center revenue", "Receita da NVIDIA com data centers"),
    question: term(
      "How much has one supplier’s business grown?",
      "Quanto cresceu o negócio de um fornecedor?",
    ),
    description: term(
      "NVIDIA reported about 28 times as much Data Center revenue in the quarter ending in October 2026 as in the same quarter of 2022.",
      "No trimestre encerrado em outubro de 2026, a receita da NVIDIA com data centers foi cerca de 28 vezes a do mesmo trimestre de 2022.",
    ),
    period: both("2022–2026"),
    type: "columns",
    x: term("October quarter", "Trimestre de outubro"),
    legend: term("Revenue in billions of US dollars", "Receita em bilhões de dólares"),
    series: [term("Revenue (US$ billions)", "Receita (US$ bilhões)")],
    suffix: "",
    max: 125,
    step: 25,
    rows: facts.nvidia.map((r) => dated(r.end.slice(0, 4), r.millions / 1000)),
    sources: ["nvidiaEarly", "nvidiaLate", "nvidiaArchive"],
    method: term(
      "We matched the Data Center figures in five quarterly filings to two market breakdowns published by NVIDIA. The calendar years correspond to fiscal Q3 of 2023 through 2027. The CSV retains the reported precision in current US dollars.",
      "Conferimos cinco declarações trimestrais com duas tabelas por mercado publicadas pela NVIDIA. Os anos de calendário correspondem ao terceiro trimestre dos anos fiscais de 2023 a 2027. O CSV mantém a precisão original em dólares correntes.",
    ),
    limitations: term(
      "Product mix, prices and market share can move one supplier’s revenue. NVIDIA changed some subcategories. We used the Data Center total throughout. This series cannot measure global spending, installed capacity or the cost of an AI task.",
      "Preços, produtos e participação de mercado afetam a receita de um fornecedor. A NVIDIA mudou algumas subcategorias. Usamos o total de data centers em toda a série. Ela não mede o investimento mundial, a capacidade instalada ou o custo de uma tarefa de IA.",
    ),
  },
  {
    slug: "lean-statements",
    image: "mathematics",
    audit: "erdos/README.md",
    topic: term("Formal mathematics", "Matemática formal"),
    name: term("What can a computer read?", "O que um computador consegue ler?"),
    question: term(
      "How much of the Erdős catalogue has been stated in Lean?",
      "Quanto do catálogo de Erdős tem enunciado em Lean?",
    ),
    description: term(
      "In December 2025, 283 of 1,128 problems had a statement in Lean, a language for formal mathematics. By November 2026, the catalogue listed 1,025 out of 1,221.",
      "Em dezembro de 2025, 283 de 1.128 problemas tinham enunciado em Lean, uma linguagem de matemática formal. Em novembro de 2026, eram 1.025 de 1.221.",
    ),
    period: term("Dec 2025 – Nov 2026", "Dez 2025 – nov 2026"),
    type: "line",
    x: term("Month", "Mês"),
    legend: term(
      "Share of problems with a statement in Lean",
      "Parcela de problemas com enunciado em Lean",
    ),
    series: [term("Formal statements", "Enunciados formais")],
    suffix: "%",
    max: 100,
    step: 25,
    rows: facts.erdos.map((r) => ({
      key: r.month,
      label: month(r.month),
      values: [r.share],
    })),
    sources: ["erdosStats", "erdosHistory"],
    method: term(
      "For each complete month we took the last available update in UTC, counted entries marked as formalized and divided by all entries. Our counts matched the project’s history in all twelve snapshots.",
      "Usamos a última atualização disponível em UTC de cada mês completo. Dividimos o número de enunciados marcados como formais pelo total de problemas. As contagens coincidiram com o histórico do projeto nos doze meses.",
    ),
    calculation: {
      title: term("Check the monthly counts", "Conferir as contagens mensais"),
      index: term("Month", "Mês"),
      periods: facts.erdos.map((r) => r.month),
      rows: [
        {
          label: term("Statements in Lean", "Enunciados em Lean"),
          values: facts.erdos.map((r) => r.statements),
        },
        {
          label: term("Catalogue entries", "Total no catálogo"),
          values: facts.erdos.map((r) => r.total),
        },
      ],
      note: term(
        "The catalogue changes. Each month uses its own denominator. The source files include exact dates and revision identifiers.",
        "O catálogo muda. Cada mês usa seu próprio denominador. Os arquivos de origem incluem datas exatas e versões.",
      ),
    },
    limitations: term(
      "A question can be written in Lean long before anyone solves it. This count reflects community work and record keeping. We did not verify each translation or measure how many discoveries AI made.",
      "Uma pergunta pode ganhar versão em Lean muito antes de alguém resolvê-la. A contagem reflete o trabalho da comunidade e a atualização da base. Não verificamos cada tradução nem medimos quantas descobertas vieram da IA.",
    ),
  },
  ...decisionStudies,
];

export const indicatorGroups = [
  {
    name: term("Work and production", "Trabalho e produção"),
    slugs: [
      "world-employment",
      "us-employment",
      "developer-time",
      "o3-prices",
      "nvidia-data-centers",
      "lean-statements",
    ],
  },
  {
    name: term("Who decides?", "Quem decide?"),
    slugs: [
      "shopping-permission",
      "matching-choices",
      "promoted-books",
      "shopping-agents",
      "shopping-support",
      "world-consumption",
    ],
  },
  {
    name: term("Relationships and status", "Relações e status"),
    slugs: [
      "choosing-gifts",
      "feeling-heard",
      "status-and-cards",
      "peers-and-ai",
      "meaning-and-relationships",
    ],
  },
  {
    name: term("Attention and value", "Atenção e valor"),
    slugs: [
      "spotify-supply",
      "netflix-attention",
      "creator-purchases",
      "ebay-distribution",
      "advertising-frequency",
    ],
  },
  {
    name: term("Long-term forecasts", "Previsões de longo prazo"),
    slugs: ["ai-risk-forecasts", "researcher-risk-estimates", "extinction-beliefs"],
  },
].map(({ name, slugs }) => ({
  name,
  items: slugs.map((slug) => required(datasetBySlug(slug))),
}));

export function datasetBySlug(slug: string) {
  return datasets.find((d) => d.slug === slug);
}
