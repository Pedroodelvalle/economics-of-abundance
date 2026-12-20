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
  "1": term("Bot vs. no service", "Robô ou nenhum atendente"),
  "2": term("Bot vs. human", "Robô ou atendente"),
  "3": term("Bot + human vs. no service", "Dupla ou nenhum atendente"),
  "4": term("Bot + human vs. human", "Dupla ou atendente"),
};
const adGroups = {
  Half: term("Half the slots on average", "Metade dos espaços, em média"),
  Full: term("All slots", "Todos os espaços"),
};
const answers = new Map([
  ["yes", term("Yes", "Sim")],
  ["no", term("No", "Não")],
  ["unsure", term("Not sure", "Não sabe")],
]);

export const datasets: Dataset[] = [
  {
    slug: "world-employment",
    image: "world",
    audit: "work/WDI.md",
    topic: term("Jobs worldwide", "Emprego no mundo"),
    name: term("Where the world works", "Em que setores as pessoas trabalham?"),
    question: term(
      "How many jobs are in services?",
      "De cada cem pessoas que trabalham, quantas prestam serviços?",
    ),
    description: term(
      "In 1991, about one worker in three worked in services. By 2025, it was one in two.",
      "Em 1991, cerca de um em cada três trabalhadores no mundo estava no setor de serviços. Em 2025, já era um em cada dois.",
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
      "A Organização Internacional do Trabalho (OIT) leva em conta a atividade principal de quem emprega a pessoa. Usamos 35 anos de dados mundiais publicados pelo Banco Mundial e conferimos cada número em outro arquivo da mesma edição. Arredondamos cada setor separadamente.",
    ),
    limitations: term(
      "The ILO fills gaps with model estimates and revises past years. An accountant can go from checking receipts to advising clients without changing sectors. This chart would miss that shift.",
      "A OIT faz estimativas quando faltam dados e pode rever os números de anos anteriores. Se uma contadora passar a semana orientando clientes em vez de conferir recibos, por exemplo, ela continua no mesmo setor. O gráfico não mostra essa mudança.",
    ),
  },
  {
    slug: "us-employment",
    image: "history",
    audit: "historical/README.md",
    topic: term("US employment", "Emprego nos EUA"),
    name: term("Where Americans worked", "Onde trabalhavam os americanos?"),
    question: term(
      "Where did people work as production changed?",
      "Como o trabalho nos EUA mudou ao longo de quase dois séculos?",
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
      "Cada ponto representa um dos dez anos que Angus Maddison estudou nos EUA. Conferimos os 30 números na tabela original. A categoria agricultura inclui pesca e cultivo de florestas. Datas mais distantes ficam mais afastadas no gráfico.",
    ),
    limitations: term(
      "These estimates cover one country and end in 1998. They cannot tell us how workers divided their time between tasks or what AI will do to employment.",
      "Os dados terminam em 1998 e cobrem apenas os EUA. Não dá para saber quanto tempo as pessoas dedicavam a cada tarefa nem prever como a IA vai afetar os empregos.",
    ),
  },
  {
    slug: "developer-time",
    image: "ambition",
    audit: "work/METR.md",
    topic: term("Time with AI", "Programação com IA"),
    name: term("When AI took more time", "Quando a IA deu mais trabalho"),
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
    x: term("Missing review time", "Como contar revisões sem registro de tempo"),
    legend: term(
      "Time with AI allowed, by treatment of missing review times",
      "Quanto o tempo mudou quando era permitido usar IA",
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
      "A METR sorteou em quais tarefas os programadores podiam usar IA. Antes, cada um estimou quanto tempo levaria sem ela. Usamos essa previsão para ajustar o logaritmo do tempo gasto e passamos o resultado para porcentagem. Quando faltou o tempo de revisão, testamos três saídas. Usar a média do grupo, contar zero ou deixar a tarefa de fora. Os intervalos de 95% seguem o método HC3 usado pela METR.",
    ),
    limitations: term(
      "The paper mentions 27 tasks awaiting review. The public file has 16 missing review times. We followed the released code for those 16. All rows use the same experiment, with self-reported times and tools available then. The last row covers 230 tasks.",
      "O artigo menciona 27 tarefas à espera de revisão. Já o arquivo público tem 16 tarefas sem registro desse tempo. Para essas 16, seguimos o código dos autores. As três linhas usam o mesmo experimento, os tempos informados pelos participantes e as ferramentas disponíveis na época. Na última linha, sobraram 230 tarefas.",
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
      "Com tanta gente nova no Spotify, a média de horas por conta também subiu?",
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
      "Dividimos o total de horas do ano por 12. Depois, dividimos pela média de contas ativas nos quatro fechamentos de trimestre. Conferimos os sete totais anuais e as 28 contagens de contas nos documentos que o Spotify enviou ao regulador e aos investidores.",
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
        "O Spotify informa as horas em bilhões e as contas em milhões. Multiplicamos as horas por mil para deixar tudo na mesma unidade. Só arredondamos no fim, para uma casa decimal.",
      ),
    },
    limitations: term(
      "The totals include podcasts and background playback. One person can have several accounts. Spotify rounds the totals and the four snapshots miss changes within each quarter. Small differences are hard to interpret.",
      "Entram podcasts e até o áudio que fica tocando em segundo plano. Uma pessoa pode usar várias contas. O Spotify arredonda os totais, e quatro datas por ano não mostram o que acontece entre elas. Pequenas diferenças pedem cautela.",
    ),
  },
  {
    slug: "netflix-attention",
    image: "cover",
    audit: "netflix/README.md",
    topic: term("Netflix viewing", "Audiência da Netflix"),
    name: term(
      "Who gets the viewing hours?",
      "Quanto da audiência vai para os grandes sucessos?",
    ),
    question: term(
      "Does the top of the list keep getting bigger?",
      "Os mais vistos ganham cada vez mais espaço?",
    ),
    description: term(
      "The top 100 entries took 19.00% of listed hours in the first half of 2025, rose to 20.38% in the second half and returned to 19.07% in early 2026.",
      "No primeiro semestre de 2025, os 100 mais vistos ficaram com 19,00% das horas assistidas na Netflix. A fatia subiu pra 20,38% no semestre seguinte e voltou a 19,07% no início de 2026. Só entram na conta os títulos que a Netflix identifica pelo nome.",
    ),
    period: term("H2 2023 – H1 2026", "2º sem. 2023 – 1º sem. 2026"),
    type: "line",
    x: halfYear,
    legend: term(
      "Netflix · Share of individually listed hours",
      "Netflix · Fatia das horas com título identificado",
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
    sources: ["netflixFirst", "netflixEarlier", "netflixLast"],
    method: term(
      "We ranked individual rows in Netflix’s six global reports by hours watched, combining films and shows. Each half-year we divided the hours of the top 100 and the top 1% by all listed hours. We rounded the number of entries in the top 1% up.",
      "Em cada um dos seis relatórios mundiais, juntamos filmes e séries e colocamos os títulos em ordem de horas assistidas. Dividimos as horas dos 100 primeiros pelo total de horas com título identificado. Repetimos a conta com o 1% mais visto, arredondando para cima o número de títulos que entra nesse grupo.",
    ),
    calculation: {
      title: term("Check the calculations", "Conferir as contas"),
      index: halfYear,
      periods: facts.netflix.map((d) => d.period),
      rows: [
        {
          label: term("Listed entries", "Títulos identificados"),
          values: facts.netflix.map((d) => d.entries),
        },
        {
          label: term("Listed hours", "Horas com título identificado"),
          values: facts.netflix.map((d) => d.namedHours),
        },
        {
          label: term("Top 100 hours", "Horas dos 100 mais vistos"),
          values: facts.netflix.map((d) => d.topHours),
        },
        {
          label: term("Top 1% entries", "Títulos no grupo de 1%"),
          values: facts.netflix.map((d) => d.percentileCount),
        },
        {
          label: term("Top 1% hours", "Horas do grupo de 1%"),
          values: facts.netflix.map((d) => d.percentileHours),
        },
        {
          label: term("Top 162 hours", "Horas dos 162 mais vistos"),
          values: facts.netflix.map((d) => d.hours162),
        },
        {
          label: term("Top 174 hours", "Horas dos 174 mais vistos"),
          values: facts.netflix.map((d) => d.hours174),
        },
      ],
      note: term(
        "Divide each group’s hours by all named hours in its column. The lists overlap. Adding their shares would count some titles more than once.",
        "Divida as horas de cada grupo pelo total de horas com título identificado na mesma coluna. As listas se sobrepõem. Somar as fatias contaria alguns títulos mais de uma vez.",
      ),
    },
    limitations: term(
      "Netflix rounds hours and lists seasons separately. We excluded grouped entries from every period. Including them in the denominator for H1 2026 would lower the top 100 share to 18.91%. A single creator can appear many times. Six periods cannot tell us what caused the swings.",
      "A Netflix arredonda as horas e conta cada temporada separadamente. Excluímos as horas em que o relatório não identifica o título. Se entrassem no total do primeiro semestre de 2026, a fatia dos 100 mais vistos cairia para 18,91%. Uma produtora pode ter vários títulos. Seis semestres não bastam para explicar as mudanças.",
    ),
  },
  {
    slug: "shopping-agents",
    image: "shop",
    audit: "aces/README.md",
    topic: term("AI shopping", "Recomendações da loja"),
    name: term("The store’s pick", "A IA segue a sugestão da loja?"),
    question: term(
      "Will an AI shopper take the store’s word for it?",
      "Quanto pesa um selo de recomendação quando quem escolhe é uma IA?",
    ),
    description: term(
      "Imagine a product with a 10% chance of being chosen. In a simulated store, an “Overall Pick” badge raised its estimated chance to between 19.9% and 42.6%, depending on the AI model.",
      "Imagine um produto com 10% de chance de ser escolhido. Numa loja simulada, só de colocar nele o selo de recomendação da loja, essa chance passaria para algo entre 19,9% e 42,6%, dependendo da IA.",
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
        label: term("Assumed chance without badge", "Exemplo sem o selo"),
        values: [required(facts.aces[0]).baseline],
      },
      ...facts.aces.map((r) => dated(r.model, r.probability)),
    ],
    sources: ["aces", "acesTables"],
    method: term(
      "The researchers randomized badges and positions in eight-product displays. We reproduced their example from the three August coefficients, keeping everything else fixed. The starting 10% is an assumption. The other bars estimate the chance with the badge.",
      "Os autores sortearam os selos e a posição de oito produtos na tela. Aplicamos os três resultados de agosto ao mesmo exemplo. A chance inicial de 10% é hipotética. As outras barras mostram a estimativa com o selo, sem mudar mais nada.",
    ),
    limitations: term(
      "The models picked from screenshots. Nobody paid or returned anything. The effect weakened when the instructions emphasized price. We checked the paper’s tables and arithmetic. We did not rerun the models.",
      "A IA escolheu olhando imagens da loja. Ninguém pagou ou devolveu um produto. Quando o pedido dava prioridade ao preço, o selo pesou menos. Conferimos as tabelas e refizemos as contas do artigo, sem rodar os modelos de novo.",
    ),
  },
  {
    slug: "shopping-support",
    image: "choice",
    audit: "presale/README.md",
    topic: term("Sales support", "Atendimento"),
    name: term("Who answers before a sale?", "Um robô ajuda a fechar a venda?"),
    question: term(
      "What changes when a chatbot answers shoppers?",
      "Depois de pedir ajuda, o cliente tem mais chance de comprar se um robô responder?",
    ),
    description: term(
      "When shoppers would otherwise see a message that help was unavailable, a chatbot raised the chance of an order by an estimated 1.31 percentage points. The comparison with a human was inconclusive.",
      "Comparado ao aviso de que não havia atendimento disponível, o robô aumentou a chance de compra em cerca de 1,31 ponto percentual. Na comparação com um atendente, a diferença ficou em aberto.",
    ),
    period: term("2023 main experiment", "Experimento principal de 2023"),
    type: "interval",
    x: term("Support comparison", "Tipo de atendimento"),
    legend: term(
      "Change in order probability, percentage points",
      "Diferença na chance de compra, em pontos percentuais",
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
      "Uma loja online sorteou o tipo de atendimento entre os clientes que pediram ajuda. Conferimos as quatro comparações do apêndice C e passamos os resultados para pontos percentuais. Para estimar cada intervalo de 95%, somamos e subtraímos 1,96 vezes o erro padrão.",
    ),
    limitations: term(
      "Customers made their own purchases. Only the first comparison has full sample details. Groups can overlap. We had no transaction logs. This is a working paper and three authors worked for or advised the retailer.",
      "A decisão de comprar era do cliente. Só temos a descrição completa do grupo da primeira comparação. Algumas pessoas podem aparecer em mais de uma linha. Não vimos os pedidos individuais. O trabalho é preliminar. Três autores trabalharam ou prestaram consultoria para a loja.",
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
      "Para cada US$ 100 vendidos na plataforma",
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
      "Usamos o valor total das vendas na plataforma, que o eBay chama de GMV. Dividimos por ele a receita líquida e, depois, o lucro operacional. Nos quatro anos, o percentual da receita bate com a taxa publicada pela empresa.",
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
        "Valores em milhões de dólares da época. O total vendido inclui impostos e frete. O eBay ainda não descontou as devoluções nem os cancelamentos nessa conta.",
      ),
    },
    limitations: term(
      "Revenue includes advertising and other services. Costs and one-off charges affect operating income. We cannot see how much an individual seller paid, the seller’s cost of production or which sales the platform made possible.",
      "A receita também inclui anúncios e outros serviços. Gastos que ocorrem uma vez só podem afetar o lucro do ano. A conta não mostra quanto cada vendedor pagou, quanto custou produzir nem quais vendas dependiam do eBay.",
    ),
  },
  {
    slug: "creator-purchases",
    image: "race",
    audit: "creators/README.md",
    topic: term("Creator influence", "Criadores e compras"),
    name: term("A post before a purchase", "Quem comprou depois de ver um post?"),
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
      "O Pew Research Center conversou com 4.628 adultos que usavam redes sociais. Conferimos os percentuais da pergunta ONLSHOP4, já com os pesos da pesquisa. O Pew arredondou as respostas. Menos de 0,5% não responderam.",
    ),
    limitations: term(
      "The question asks about memory. It cannot establish that the post caused a sale, that the creator was paid or that a second post would work. The published margin of error for the full survey does not apply to this subgroup.",
      "A resposta depende da memória de cada pessoa. Ela não diz se foi o post que levou à compra, se o criador recebeu pelo trabalho ou se adiantaria publicar de novo. A margem de erro da pesquisa inteira não vale para esse grupo.",
    ),
  },
  {
    slug: "advertising-frequency",
    image: "race",
    audit: "yahoo/README.md",
    topic: term("Ad frequency", "Frequência de anúncios"),
    name: term("What did another ad add?", "Vale a pena mostrar o anúncio de novo?"),
    question: term(
      "What can a test tell us about repeating an ad?",
      "Quanto a loja vendeu a mais quando repetiu os anúncios?",
    ),
    description: term(
      "In a two-week experiment, the retailer sold an estimated $0.48 more per exposed customer at full intensity and $0.22 more at half intensity. Both comparisons use the same control group.",
      "Em duas semanas, as vendas da loja aumentaram cerca de US$ 0,48 por cliente que viu a campanha completa e US$ 0,22 com os anúncios em metade dos espaços. A comparação usa o mesmo grupo de controle.",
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
      "O Yahoo sorteou quem veria a loja em todos os espaços do teste, em metade deles ou em nenhum. O último grupo viu anúncios do Yahoo Search. Conferimos os resultados de 1.714.704 pessoas que viram ao menos um anúncio do teste. Para estimar os intervalos de 95%, somamos e subtraímos 1,96 vezes o erro padrão robusto.",
    ),
    limitations: term(
      "The study could not establish the extra gain from doubling frequency. It measured sales at one retailer, with no creator partnerships or profit data. Yahoo employed the researchers and funded the study. Individual records were unavailable.",
      "Ainda não dá para saber quanto a loja ganhou ao dobrar a frequência. O estudo mediu vendas de uma única loja. Não mediu lucro nem parcerias com criadores. O Yahoo financiou o trabalho e empregava os pesquisadores. Os dados de cada cliente são privados.",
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
      "Quanto passou a custar um milhão de tokens?",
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
      "Conferimos a tabela de abril, o anúncio de 10 de junho e a documentação da API. Para a versão padrão do o3, fizemos duas contas. Uma para o texto enviado sem reaproveitar conteúdo salvo e outra para o texto gerado pela IA.",
    ),
    limitations: term(
      "OpenAI said the model stayed the same. We did not retest quality. A task can take several attempts, extra tools and a person’s time. These historical quotes cover only the tokens.",
      "Segundo a OpenAI, o modelo era o mesmo. Não testamos a qualidade das respostas. O preço cobre só os tokens. Para terminar uma tarefa, talvez ainda seja preciso tentar de novo, usar outra ferramenta ou pedir a alguém que confira o resultado.",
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
      "Quanto a NVIDIA faturou com data centers?",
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
      "Comparamos cinco relatórios trimestrais com duas tabelas da própria NVIDIA. Cada ponto mostra o terceiro trimestre de um ano fiscal, de 2023 a 2027, identificado pelo ano em que o trimestre terminou. O CSV traz os números publicados, em dólares da época.",
    ),
    limitations: term(
      "Product mix, prices and market share can move one supplier’s revenue. NVIDIA changed some subcategories. We used the Data Center total throughout. This series cannot measure global spending, installed capacity or the cost of an AI task.",
      "Usamos o total de data centers porque a NVIDIA mudou algumas das divisões internas. A receita da empresa também varia com os preços, o que ela vende e sua fatia de mercado. Esse dado não mede o investimento mundial nem diz quanta capacidade existe ou quanto custa uma tarefa de IA.",
    ),
  },
  {
    slug: "lean-statements",
    image: "mathematics",
    audit: "erdos/README.md",
    topic: term("Formal mathematics", "Matemática formal"),
    name: term(
      "What can a computer read?",
      "Quantos problemas de matemática já estão escritos em Lean?",
    ),
    question: term(
      "How much of the Erdős catalogue has been stated in Lean?",
      "Quanto do catálogo de problemas de Erdős já ganhou uma versão em Lean?",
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
      "Para cada mês completo, consultamos a última atualização disponível no horário UTC. Dividimos o número de enunciados já escritos em Lean pelo total de problemas naquele mês. Os números bateram com o histórico do projeto nos doze meses.",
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
        "Como o catálogo muda, usamos o total de problemas de cada mês. Os arquivos originais trazem as datas e as versões.",
      ),
    },
    limitations: term(
      "A question can be written in Lean long before anyone solves it. This count reflects community work and record keeping. We did not verify each translation or measure how many discoveries AI made.",
      "Um problema pode ser escrito em Lean muitos anos antes de alguém descobrir a solução. A contagem acompanha o trabalho de quem mantém o catálogo. Não conferimos cada versão em Lean nem contamos descobertas feitas por IA.",
    ),
  },
  {
    slug: "workday",
    image: "history",
    audit: "timeuse/README.md",
    topic: term("Time at work", "Tempo no trabalho"),
    name: term("Less email. A shorter day?", "Menos e-mails, mais tempo livre?"),
    question: term(
      "What changed when workers got access to Copilot?",
      "O que mudou na rotina de quem ganhou acesso ao Copilot?",
    ),
    description: term(
      "People offered Copilot spent about 82 fewer minutes a week in Outlook. Outside usual hours, time in three work apps fell by 15 minutes. These measures overlap.",
      "Quem ganhou acesso ao Copilot passou cerca de 82 minutos a menos por semana no Outlook. Fora do expediente, o tempo em três aplicativos caiu 15 minutos. Um mesmo minuto pode entrar nas duas contas.",
    ),
    period: term("66 firms · 2023–24", "66 empresas · 2023 e 2024"),
    type: "interval",
    x: term("Activity", "Atividade"),
    legend: term(
      "Change in minutes per week with access",
      "Quanto o tempo mudou, em minutos por semana",
    ),
    series: [term("Change (minutes)", "Variação em minutos"), ...limits],
    suffix: "",
    decimals: 1,
    min: -120,
    max: 120,
    step: 60,
    rows: facts.office.map((r) =>
      interval(
        r.item,
        {
          outlook: term("Outlook", "Outlook"),
          email_free_blocks: term(
            "Long blocks without email",
            "Períodos longos sem e-mail",
          ),
          outlook_outside: term("Outlook after hours", "Outlook fora do expediente"),
          teams: term("Teams meetings", "Reuniões no Teams"),
          word: term("Word", "Word"),
          three_apps_outside: term("All three after hours", "Os três fora do expediente"),
        },
        r,
      ),
    ),
    sources: ["copilotTime"],
    method: term(
      "Microsoft randomly offered access within companies. We use all six time measures in column 2 of table 2 for weeks 13–24, including workers who never used the tool. Long blocks last at least 30 minutes during usual hours without Outlook activity. The researchers inferred usual hours from earlier use. We converted hours to minutes and estimated each 95% interval from the reported standard error.",
      "A Microsoft sorteou quem receberia acesso em cada empresa. A comparação inclui até quem nunca usou a ferramenta. Usamos as seis medidas de tempo da coluna 2 da tabela 2, da 13ª à 24ª semana. Os autores estimaram o horário de trabalho pelo uso anterior do Outlook. Contaram como períodos longos os de pelo menos meia hora sem usar o aplicativo durante o expediente. Passamos os valores para minutos e calculamos os intervalos de 95% com os erros padrão publicados.",
    ),
    limitations: term(
      "Time on screen is only part of a workday. The study didn’t track pay or total hours. Samples vary by app. Our intervals show one result at a time. After accounting for multiple comparisons, the authors found no clear change in Word or Teams time. Microsoft ran the study and employed several authors.",
      "O tempo nos aplicativos é só uma parte da jornada. O estudo não acompanhou salários nem o total de horas trabalhadas. Cada aplicativo teve um número diferente de participantes. Nossos intervalos mostram um resultado por vez. Depois de levar em conta o número de comparações, os autores não conseguiram confirmar uma mudança no Word ou no Teams. A Microsoft conduziu o estudo e empregava parte dos autores.",
    ),
  },
  {
    slug: "lower-prices",
    image: "shop",
    audit: "pass-through/README.md",
    topic: term("Cost and price", "Custo e preço"),
    name: term(
      "How much of a cost cut reaches the customer?",
      "Se o custo cai, quanto o cliente economiza?",
    ),
    question: term(
      "How did maize prices respond to a subsidy for sellers?",
      "Quanto o preço do milho caiu com um subsídio para os vendedores?",
    ),
    description: term(
      "In 60 markets in western Kenya, prices fell by an estimated 22.4% of a temporary cut in traders’ costs. Sales volume also changed.",
      "Em 60 mercados no oeste do Quênia, em média, 22,4% do que o vendedor economizou por quilo de milho chegou ao comprador na forma de um preço menor.",
    ),
    period: term("Western Kenya · 2016", "Oeste do Quênia · 2016"),
    type: "interval",
    x: term("Subsidy per 90 kg bag", "Subsídio por saco de 90 kg"),
    legend: term(
      "Share of the cost cut passed on in lower prices",
      "Quanto da economia do vendedor chegou a quem comprou",
    ),
    series: [term("Pass-through", "Repasse ao comprador"), ...limits],
    suffix: "%",
    decimals: 1,
    min: 0,
    max: 40,
    step: 10,
    rows: facts.passthrough.map((r) =>
      interval(
        r.item,
        {
          overall: term("Both levels together", "Os dois valores juntos"),
          low: term("200 shillings", "200 xelins"),
          high: term("400 shillings", "400 xelins"),
        },
        r,
      ),
    ),
    sources: ["maize", "maizeTrial"],
    method: term(
      "Each market went through three four-week periods in random order. The authors compared effective prices per kilogram during a subsidy with prices during a control period. All rows use the same 1,860 observations. The first pools both subsidy levels. We calculated approximate 95% intervals separately from the reported standard errors.",
      "Cada mercado passou por três períodos de quatro semanas, em ordem sorteada. Os autores compararam o preço pago por quilo no período com subsídio e no período de controle. As três linhas usam as mesmas 1.860 observações. A primeira reúne os dois valores de subsídio. Calculamos um intervalo aproximado de 95% para cada resultado com os erros padrão do artigo.",
    ),
    limitations: term(
      "A 22.4% pass-through means a fraction of the cost saving, not a 22.4% drop in the price of maize. We don’t know the change in profit. The trial took place in one region and concerns a temporary subsidy. A lasting improvement in software could play out differently.",
      "Os 22,4% se referem à economia do vendedor. A queda no preço do milho foi bem menor. A quantidade vendida também mudou, por isso não dá para saber quanto sobrou de lucro. O subsídio durou pouco e o teste se limitou a uma região. Uma tecnologia que reduz os custos por anos pode ter outro efeito.",
    ),
  },
  {
    slug: "names-in-ads",
    image: "records",
    audit: "social-ads/README.md",
    topic: term("Friends in ads", "Amigos nos anúncios"),
    name: term(
      "Does a familiar name make you click?",
      "Você clicaria se visse o nome de um amigo?",
    ),
    question: term(
      "What changed when an ad showed another friend who liked the page?",
      "O que mudou quando mais um amigo apareceu no anúncio?",
    ),
    description: term(
      "When two friends had liked a Facebook page and both could be shown, naming both instead of one raised the click rate by 10.3% relative to the one-name rate.",
      "Quando dois amigos tinham curtido uma página e os dois podiam aparecer no anúncio, mostrar os dois nomes aumentou a taxa de cliques em 10,3% em relação a mostrar um só.",
    ),
    type: "interval",
    period: term("Facebook · 2011", "Facebook · 2011"),
    x: term("Outcome and eligible friends", "Ação e número de amigos que podiam aparecer"),
    legend: term(
      "Relative change in click or like rate",
      "Aumento relativo na taxa de cliques ou de curtidas",
    ),
    series: [term("Relative change", "Variação relativa"), ...limits],
    suffix: "%",
    decimals: 1,
    min: 0,
    max: 15,
    step: 5,
    rows: facts.ads.map((r) =>
      interval(
        r.outcome,
        {
          "1-2-click": term("Clicks · 2 friends", "Cliques · 2 amigos"),
          "1-2-page_like": term("Likes · 2 friends", "Curtidas · 2 amigos"),
          "1-3-click": term("Clicks · 3 friends", "Cliques · 3 amigos"),
          "1-3-page_like": term("Likes · 3 friends", "Curtidas · 3 amigos"),
          "2-1-click": term("Clicks · 1 friend", "Cliques · 1 amigo"),
          "2-1-page_like": term("Likes · 1 friend", "Curtidas · 1 amigo"),
        },
        r,
      ),
    ),
    sources: ["socialAd"],
    method: term(
      "The first four rows compare showing two names with showing one, even when three friends qualified. The last two compare one name with a count of page likes. Facebook varied what people saw at random. We checked the reported estimates and 95% intervals against two editions of the paper.",
      "Nas quatro primeiras linhas, o anúncio mostrava um ou dois nomes, mesmo quando três amigos podiam aparecer. Nas duas últimas, mostrava o nome de um amigo ou o total de curtidas da página. O Facebook sorteou qual versão apareceria. Conferimos os resultados e os intervalos de 95% em duas versões do artigo.",
    ),
    limitations: term(
      "The researchers measured clicks and page likes. They didn’t compare repeat partnerships with new creators or follow sales. Ad height could vary slightly in the first experiment. Some authors worked at Facebook.",
      "O estudo mediu cliques e curtidas. Não acompanhou vendas nem comparou parcerias longas com campanhas avulsas. No primeiro teste, a altura do anúncio podia variar um pouco. Parte dos autores trabalhava no Facebook.",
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
      "workday",
      "o3-prices",
      "nvidia-data-centers",
      "lean-statements",
    ],
  },
  {
    name: term("Who decides?", "Quem decide?"),
    slugs: [
      "shopping-permission",
      "shopping-influence",
      "last-item",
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
      "relationships-brazil",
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
      "names-in-ads",
      "lower-prices",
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
