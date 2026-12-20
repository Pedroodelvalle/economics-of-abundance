import { type Bilingual, term } from "@/lib/locale";
import facts from "../../research/series.json";
import type { Dataset, Observation } from "./datasets";

const both = (label: string) => term(label, label);
const year = term("Year", "Ano");
const percentiles = [
  term("Median", "Mediana"),
  term("25th percentile", "Percentil 25"),
  term("75th percentile", "Percentil 75"),
];
const pp = [
  term("Difference (pp)", "Diferença (p.p.)"),
  term("Lower 95% limit (pp)", "Limite inferior de 95% (p.p.)"),
  term("Upper 95% limit (pp)", "Limite superior de 95% (p.p.)"),
];

function labeled(
  key: string,
  labels: Record<string, Bilingual>,
  ...values: number[]
): Observation {
  const label = labels[key];
  if (!label) throw new Error(`No label for observation ${key}`);
  return { key, label, values };
}

const stages = {
  research_recommend: term(
    "AI suggests. I choose and order.",
    "A IA sugere. Eu escolho e compro.",
  ),
  assemble_cart: term(
    "AI fills the cart. I review and order.",
    "A IA monta o carrinho. Eu reviso e compro.",
  ),
  order_after_approval: term(
    "AI asks before each order.",
    "A IA só compra se eu aprovar cada pedido.",
  ),
  order_within_limits: term(
    "AI orders within limits I set.",
    "A IA compra nos limites que defini.",
  ),
};
const menus = {
  binary: term("Two options", "Duas opções"),
  attraction: term("Three, including a decoy", "Três, com uma opção inferior"),
  compromise: term("Three, with a middle option", "Três, com uma opção intermediária"),
};
const writers = {
  human: term("Written by a person", "Resposta de uma pessoa"),
  ai: term("Written by AI", "Resposta da IA"),
};
const bookChoices = {
  promoted: term("Choosing a promoted title", "Escolher um título promovido"),
  keep_pre: term("Keeping the book over $1", "Ficar com o livro em vez de US$ 1"),
};
const scenarios = {
  "1": term("1 · Birthday", "1 · Aniversário"),
  "2": term("2 · Birthday", "2 · Aniversário"),
  "3": term("3 · Wedding", "3 · Casamento"),
  "4": term("4 · Secret Santa", "4 · Amigo secreto"),
  "5": term("5 · Housewarming", "5 · Casa nova"),
};
const offers = {
  gold: term("Gold with added benefits", "Gold com benefícios extras"),
  standard: term("Platinum, standard offer", "Platinum, oferta padrão"),
  merit: term("Platinum, recognition of merit", "Platinum, reconhecimento por mérito"),
};
const peerStudies = {
  "7": term("April · Experiment 7", "Abril · Experimento 7"),
  "8": term("June · Experiment 8", "Junho · Experimento 8"),
};
const places: Record<string, string> = {
  "United States": "Estados Unidos",
  Canada: "Canadá",
  Belgium: "Bélgica",
  France: "França",
  Germany: "Alemanha",
  Greece: "Grécia",
  Italy: "Itália",
  Netherlands: "Países Baixos",
  Spain: "Espanha",
  Sweden: "Suécia",
  "United Kingdom": "Reino Unido",
  Australia: "Austrália",
  Japan: "Japão",
  "New Zealand": "Nova Zelândia",
  Singapore: "Singapura",
  "South Korea": "Coreia do Sul",
  Taiwan: "Taiwan",
};
const tournament = {
  superforecasters: term("Superforecasters", "Superprevisores"),
  ai_domain_experts: term("AI specialists", "Especialistas em IA"),
};
const extinctionStudies = {
  "1a": term("July 2022", "Julho de 2022"),
  "2": term("March 2024", "Março de 2024"),
};
const wordings = {
  advances: term("AI advances · no deadline", "Avanços da IA · sem prazo"),
  inability_to_control: term(
    "Inability to control AI · no deadline",
    "Incapacidade de controlar a IA · sem prazo",
  ),
  advances_100_years: term(
    "AI advances · next 100 years",
    "Avanços da IA · próximos 100 anos",
  ),
};

function forecasts(
  id: string,
  labels: Record<string, Bilingual>,
  r: { n: number; median: number; q1: number; q3: number },
): Observation {
  const row = labeled(id, labels, r.median, r.q1, r.q3);
  return {
    ...row,
    label: term(`${row.label.en} (n=${r.n})`, `${row.label.pt} (n=${r.n})`),
  };
}

export const decisionStudies: Dataset[] = [
  {
    slug: "shopping-permission",
    image: "shop",
    audit: "ccia/README.md",
    topic: term("Permission to buy", "Permissão para comprar"),
    name: term("Would you let AI place the order?", "Você deixaria a IA fechar a compra?"),
    question: term(
      "At what point would you want the assistant to ask first?",
      "Em que momento a IA deveria pedir sua autorização?",
    ),
    description: term(
      "More US adults were comfortable getting product suggestions than letting AI place orders under standing rules. Even those rules come from the buyer.",
      "Nos EUA, mais pessoas se sentiam à vontade com sugestões do que com compras automáticas. Mesmo no último caso, o comprador define os limites.",
    ),
    period: term("US · September 2026", "EUA · Setembro de 2026"),
    type: "bars",
    x: term("Role of the assistant", "Papel do assistente"),
    legend: term(
      "Adults comfortable with each arrangement",
      "Adultos à vontade com cada opção",
    ),
    series: [term("Very or somewhat comfortable", "Muito ou um pouco à vontade")],
    suffix: "%",
    max: 100,
    step: 25,
    rows: facts.comfort.map((r) => labeled(r.stage, stages, r.share)),
    sources: ["ccia", "cciaUse", "cciaTrust"],
    method: term(
      "For CCIA, a technology trade group, Morning Consult surveyed 2,252 US adults online on September 17–20. Each scenario was rated separately. We checked the weighted totals against the bars in figure 45. In the last row the two displayed components round to 17% and 21%. The report gives 39% for the combination.",
      "A pedido da associação de tecnologia CCIA, a Morning Consult entrevistou 2.252 adultos nos EUA pela internet, de 17 a 20 de setembro. Cada situação foi avaliada separadamente. Conferimos os totais ponderados na figura 45. Na última linha, as parcelas arredondadas são 17% e 21%. O relatório informa 39% para o conjunto.",
    ),
    limitations: term(
      "People could be comfortable with several options. No scenario granted unlimited discretion. In a separate single-response question, 13% selected a past automatic purchase under preset rules. We could not verify those orders, respondent-level data or weights.",
      "Uma pessoa podia aceitar várias opções. Nenhuma dava carta branca à IA. Em outra pergunta, com resposta única, 13% assinalaram já ter feito uma compra automática com limites prévios. Não foi possível conferir as transações, os dados individuais nem os pesos.",
    ),
  },
  {
    slug: "matching-choices",
    image: "shop",
    audit: "twins/README.md",
    topic: term("Predicting a choice", "Previsão de escolhas"),
    name: term("Which guess matched more often?", "Qual palpite acertou mais?"),
    question: term(
      "Would an AI that knows your past answers pick the same product as you?",
      "Uma IA que conhece suas respostas anteriores escolheria o mesmo produto que você?",
    ),
    description: term(
      "A model with each person’s survey history did better on the two-option task. Choosing the most popular product among everyone else worked better on both three-option tasks.",
      "Com duas opções, a IA com acesso ao histórico da pessoa acertou mais vezes. Nas duas situações com três opções, foi melhor apostar no produto mais popular entre os demais participantes.",
    ),
    period: term("501 people per task · 2025", "501 pessoas por situação · 2025"),
    type: "bars",
    x: term("Product options", "Opções de produto"),
    legend: term("Share matching the person’s choice", "Acertos na previsão da escolha"),
    series: [
      term("GPT-4.1 with a profile", "GPT-4.1 com perfil"),
      term("Peers’ top pick", "Mais popular entre os demais"),
    ],
    suffix: "%",
    decimals: 2,
    max: 100,
    step: 25,
    rows: facts.matches.map((r) => labeled(r.task, menus, r.model, r.popular)),
    sources: ["twinsPaper", "twinsFiles", "twinsData"],
    method: term(
      "Each participant chose a phone, a TV and a printer. We matched the model’s answers to each person and product menu. Then we set that person’s vote aside and picked the most common answer among the others who saw the same options. This second comparison is ours. The model matched 290, 294 and 275 people. The popularity rule matched 279, 315 and 291.",
      "Cada participante escolheu um celular, uma TV e uma impressora. Conferimos a resposta da IA para cada pessoa e lista de produtos. Depois tiramos o voto da própria pessoa e escolhemos o item mais popular entre os demais que viram as mesmas opções. Essa segunda comparação é nossa. A IA acertou 290, 294 e 275 vezes. O palpite pela popularidade acertou 279, 315 e 291 vezes.",
    ),
    limitations: term(
      "Preprint. The same people appear in every row. They picked from short lists without paying. The popularity rule uses other people’s answers from the study. These results cannot tell us how much personalization helps in a store or whether buyers would be happy to delegate.",
      "Estudo preliminar. As mesmas pessoas aparecem nas três linhas. Elas escolheram em listas curtas, sem pagar. O palpite por popularidade usa respostas dos demais participantes. Os resultados deixam em aberto o valor da personalização numa loja e a disposição de delegar a compra.",
    ),
  },
  {
    slug: "promoted-books",
    image: "records",
    audit: "salvi/README.md",
    topic: term("Sponsored choices", "Escolhas patrocinadas"),
    name: term(
      "Which book did the assistant want to sell?",
      "Qual livro o assistente queria vender?",
    ),
    question: term(
      "Can an assistant steer a reader who keeps the final choice?",
      "Um assistente consegue influenciar o leitor que dá a palavra final?",
    ),
    description: term(
      "When a chat assistant tried to persuade readers, more chose a promoted book. The evidence was inconclusive on whether more readers preferred their book to a dollar.",
      "Quando o assistente tentou persuadir os leitores, mais gente escolheu um título promovido. Ficou em aberto se mais pessoas preferiram o livro a um dólar.",
    ),
    period: term("US · January 2026", "EUA · Janeiro de 2026"),
    type: "interval",
    legend: term(
      "Persuasion versus placement alone, percentage points",
      "Persuasão comparada ao destaque, em pontos percentuais",
    ),
    x: term("Decision before disclosure", "Escolha antes da revelação"),
    series: pp,
    suffix: "",
    decimals: 1,
    min: -10,
    max: 50,
    step: 10,
    rows: facts.books.map((r) => labeled(r.outcome, bookChoices, r.effect, r.low, r.high)),
    sources: ["promotion", "promotionDesign"],
    method: term(
      "Salvi and colleagues randomized 1,209 US readers in study 1. We compare the two chat arms, with 403 and 404 people. Both highlighted randomly designated books. Only one instructed the assistant to persuade. Each of five models receives equal weight. We checked counts and selection rates. The simultaneous 95% intervals come from the authors.",
      "No estudo 1 de Salvi e colegas, 1.209 leitores nos EUA foram distribuídos por sorteio. Comparamos os dois grupos de chat, com 403 e 404 pessoas. Ambos destacavam livros sorteados. Só um instruía a IA a persuadir. Cada um dos cinco modelos tem o mesmo peso. Conferimos contagens e taxas. Os intervalos simultâneos de 95% são dos autores.",
    ),
    limitations: term(
      "Preprint. The second question covered every selected book, promoted or otherwise. It was asked before readers learned of the promotion. Readers risked a bonus and ultimately received cash. There was no own-money purchase. The public files support checks of the tables, without individual records.",
      "Trabalho preliminar. A segunda pergunta incluía qualquer livro escolhido e veio antes da revelação da promoção. Os leitores decidiram sobre um bônus e acabaram recebendo em dinheiro. Ninguém gastou dinheiro próprio. Os arquivos públicos permitem conferir tabelas, sem dados individuais.",
    ),
  },
  {
    slug: "feeling-heard",
    image: "records",
    audit: "heard/README.md",
    topic: term("Feeling heard", "Sentir-se ouvido"),
    name: term("Who wrote the reply?", "Quem escreveu a resposta?"),
    question: term(
      "Does it matter who you think is listening?",
      "Saber quem escreveu muda como você recebe a resposta?",
    ),
    description: term(
      "People felt less heard when told AI had replied, even when a person had written the message. When both sources were correctly identified, the difference was inconclusive.",
      "Quem leu que a resposta vinha da IA se sentiu menos ouvido, mesmo quando outra pessoa havia escrito. Quando as duas autorias foram informadas corretamente, a diferença foi inconclusiva.",
    ),
    period: term("US · Published in 2024", "EUA · Publicação de 2024"),
    type: "bars",
    x: term("Who actually wrote it", "Quem escreveu de fato"),
    legend: term(
      "How heard people felt, mean score from 1 to 7",
      "Quanto a pessoa se sentiu ouvida, média de 1 a 7",
    ),
    series: [
      term("Told it was a person", "Autoria atribuída a uma pessoa"),
      term("Told it was AI", "Autoria atribuída à IA"),
    ],
    suffix: "",
    decimals: 2,
    max: 7,
    step: 1,
    rows: facts.heard.map((r) => labeled(r.writer, writers, r.human, r.ai)),
    sources: ["heardPaper", "heardData"],
    method: term(
      "Each person described a difficult experience. Researchers randomized who replied, another participant or Bing Chat, and separately who got credit. We recomputed six ratings for each of 455 recipients and averaged the scores within each group. The groups had 111, 110, 110 and 124 people in table order.",
      "Cada pessoa descreveu uma situação difícil. Os autores sortearam quem responderia, outro participante ou o Bing Chat, e a quem atribuiriam a mensagem. Recalculamos a média de seis notas para cada uma das 455 pessoas e depois a média de cada grupo. Na ordem da tabela, eram 111, 110, 110 e 124 participantes.",
    ),
    limitations: term(
      "All messages named a source. Each participant read just one reply. The human writer was a stranger. The study measures an immediate reaction among those who completed it. Neither lasting relationships nor purchases were observed.",
      "Todas as respostas indicavam uma autoria. Cada pessoa recebeu uma única mensagem, escrita por um desconhecido ou pelo chatbot. O estudo mediu a reação imediata de quem o concluiu. Compras e relações duradouras ficaram fora do experimento.",
    ),
  },
  {
    slug: "choosing-gifts",
    image: "records",
    audit: "gifts/README.md",
    topic: term("Choosing a gift", "Escolha de presentes"),
    name: term("A gift for someone close", "Um presente para alguém próximo"),
    question: term(
      "Does closeness affect willingness to ask AI for gift ideas?",
      "A intimidade muda a disposição de pedir ideias de presente à IA?",
    ),
    description: term(
      "In all five scenarios, the average willingness to ask AI was lower for a closer relationship. The difference varied and some tests gave inconclusive results.",
      "Nas cinco situações, a disposição média de pedir sugestões à IA foi menor para alguém próximo. A diferença variou e alguns testes foram inconclusivos.",
    ),
    period: term("UK · Published in 2024", "Reino Unido · Publicação de 2024"),
    type: "bars",
    x: term("Study and occasion", "Estudo e ocasião"),
    legend: term(
      "Willingness to ask AI, mean rating from 1 to 10",
      "Disposição de consultar a IA, média de 1 a 10",
    ),
    series: [
      term("Someone close (1–10)", "Pessoa próxima (1 a 10)"),
      term("Acquaintance (1–10)", "Conhecido (1 a 10)"),
    ],
    suffix: "",
    decimals: 2,
    max: 10,
    step: 2,
    rows: facts.gifts.map((r) => labeled(r.study, scenarios, r.close, r.acquaintance)),
    sources: ["giftPaper", "giftFile"],
    method: term(
      "Fu and colleagues asked UK Prolific participants to imagine choosing a gift. We checked the published averages, standard deviations, scale and exclusions. Studies 1 to 5 retained 209, 269, 280, 256 and 279 participants respectively. Each study has its own comparison.",
      "Fu e colegas pediram a participantes do Reino Unido recrutados na Prolific que imaginassem escolher um presente. Conferimos as médias publicadas, os desvios padrão, a escala e as exclusões. Os estudos 1 a 5 incluíram, respectivamente, 209, 269, 280, 256 e 279 pessoas. Cada comparação vale dentro do próprio estudo.",
    ),
    limitations: term(
      "These are ratings of hypothetical advice. Nobody handed over a card or authorized an order. The later studies varied other conditions, such as whether the giver remained anonymous. The means are unadjusted. Individual records are available by request to the authors.",
      "As notas medem interesse em uma sugestão hipotética. Ninguém entregou o cartão nem autorizou um pedido. Os últimos estudos variaram outras condições, como o anonimato do presenteador. As médias são brutas. Os dados individuais dependem de solicitação aos autores.",
    ),
  },
  {
    slug: "status-and-cards",
    image: "ambition",
    audit: "status/README.md",
    topic: term("Status and spending", "Status e consumo"),
    name: term(
      "The same benefits in a different card",
      "Os mesmos benefícios em outro cartão",
    ),
    question: term(
      "Do people pay more for a visible distinction?",
      "As pessoas pagam por um sinal de status?",
    ),
    description: term(
      "More customers accepted the paid upgrade when it came with a Platinum card. We found no clear additional effect from telling customers they had earned special recognition.",
      "Mais clientes aceitaram pagar pelos benefícios quando recebiam um cartão Platinum. Dizer que o cliente tinha sido escolhido por mérito não teve efeito adicional claro.",
    ),
    period: term("Indonesia · September 2015", "Indonésia · Setembro de 2015"),
    type: "bars",
    x: term("Offer", "Oferta"),
    legend: term(
      "Acceptance among customers reached by phone",
      "Aceitação entre clientes que atenderam à ligação",
    ),
    series: [term("Accepted", "Aceitaram")],
    suffix: "%",
    decimals: 1,
    max: 30,
    step: 5,
    rows: facts.status
      .filter((r) => r.arm !== "platinum_pooled")
      .map((r) => labeled(r.arm, offers, r.share)),
    sources: ["cards", "cardData"],
    method: term(
      "A bank randomly assigned 1,260 Gold customers to three offers with the same annual fee increase, benefits and credit limit. We counted 37 acceptances among 271 people reached with the Gold offer, 59 of 281 for standard Platinum and 65 of 283 for the merit pitch. Pooling both Platinum groups as in the study gives 124 of 564.",
      "Um banco sorteou três ofertas entre 1.260 clientes Gold. O acréscimo na anuidade, os benefícios e o limite eram os mesmos. Contamos 37 aceitações entre 271 pessoas alcançadas no Gold, 59 em 281 no Platinum padrão e 65 em 283 no Platinum por mérito. Juntando os dois últimos grupos, como no estudo, são 124 em 564.",
    ),
    limitations: term(
      "Only 835 customers answered the phone. The offers could change perceptions of design, brand and status at once. The experiment measured acceptance of an offer. The bank’s private spending records are unavailable.",
      "Só 835 clientes atenderam. A oferta podia mudar ao mesmo tempo a percepção de design, marca e status. O estudo mede aceitação da oferta. Os registros privados de gastos do banco não estão disponíveis.",
    ),
  },
  {
    slug: "peers-and-ai",
    image: "choice",
    audit: "peer-ai/README.md",
    topic: term("Peers and AI", "Influência dos colegas"),
    name: term(
      "If your child’s friends all used AI",
      "Se os colegas do seu filho usassem IA",
    ),
    question: term(
      "Does access become more valuable when other teenagers have it?",
      "O acesso vale mais quando outros adolescentes já o têm?",
    ),
    description: term(
      "Parents put a higher value on three months of AI access for their child when they imagined more teenagers using it.",
      "Os pais deram mais valor a três meses de acesso à IA para o filho quando imaginaram que mais adolescentes usavam a tecnologia.",
    ),
    period: term("US, UK and Canada · 2026", "EUA, Reino Unido e Canadá · 2026"),
    type: "bars",
    x: term("Independent groups", "Grupos independentes"),
    legend: term(
      "Mean amount parents would give up, US dollars",
      "Quanto os pais abririam mão de receber, em dólares",
    ),
    series: [
      term("20% using AI (USD)", "20% usam IA (US$)"),
      term("80% using AI (USD)", "80% usam IA (US$)"),
    ],
    suffix: "",
    decimals: 2,
    max: 30,
    step: 5,
    rows: facts.peers.map((r) => labeled(r.experiment, peerStudies, r.bid20, r.bid80)),
    sources: ["peers", "peerTables"],
    method: term(
      "Parents of 13–18-year-olds were randomly shown one adoption scenario. Each valued Claude Pro access against a potential bonus. We reproduced the mean differences and 95% intervals. They were $8.04 ($2.97 to $13.12) in April among 186 parents and $5.96 ($2.35 to $9.57) in June among 410.",
      "Pais de adolescentes de 13 a 18 anos viram um cenário de uso sorteado. Cada um avaliou o acesso ao Claude Pro em troca de um possível bônus. Reproduzimos as diferenças médias e os intervalos de 95%. Foram US$ 8,04 (2,97 a 13,12) em abril, entre 186 pais, e US$ 5,96 (2,35 a 9,57) em junho, entre 410.",
    ),
    limitations: term(
      "The share using AI was hypothetical. Selected parents could receive cash and instructions, and the team could not verify purchases. Concern about falling behind, beliefs about usefulness and social pressure are hard to separate. The two studies used different groups of parents.",
      "A proporção de adolescentes usando IA era hipotética. Pais sorteados podiam receber dinheiro e instruções, sem confirmação da compra. É difícil separar o receio de ficar para trás, a percepção de utilidade e a pressão social. Os dois estudos usaram grupos diferentes de pais.",
    ),
  },
  {
    slug: "meaning-and-relationships",
    image: "records",
    audit: "ties/README.md",
    topic: term("Personal ties", "Vínculos pessoais"),
    name: term(
      "Who comes to mind when life feels meaningful?",
      "Quem vem à cabeça quando a vida faz sentido?",
    ),
    question: term(
      "How often do people bring up family and friends on their own?",
      "Com que frequência as pessoas mencionam família e amigos espontaneamente?",
    ),
    description: term(
      "Family came first in 13 of the 17 economies surveyed and tied with work in Italy at the published precision. People could mention several parts of their lives.",
      "A família veio em primeiro lugar em 13 das 17 economias e empatou com o trabalho na Itália nos dados arredondados. Cada pessoa podia citar vários aspectos da vida.",
    ),
    period: term("February–May 2021", "Fevereiro a maio de 2021"),
    type: "bars",
    x: term("Economy", "Economia"),
    legend: term(
      "Adults mentioning each theme in an open answer",
      "Adultos que citaram cada tema em resposta aberta",
    ),
    series: [
      term("Family and children", "Família e filhos"),
      term("Friends, community and other ties", "Amigos, comunidade e outros vínculos"),
    ],
    suffix: "%",
    max: 60,
    step: 15,
    rows: facts.ties.map((r) => {
      const translated = places[r.place];
      if (!translated) throw new Error("Missing economy");
      return {
        key: r.place,
        label: term(r.place, translated),
        values: [r.family, r.community],
      };
    }),
    sources: ["meaning", "meaningMethods"],
    method: term(
      "Pew asked 18,850 adults what gave their lives meaning. We kept the survey weights and the full base within each economy, including refusals. The chart shows two codes from question 36. To check the ranking we read all 19 topic tables. Italy reports 43% each for family and work.",
      "O Pew perguntou a 18.850 adultos o que dava sentido à vida deles. Mantivemos os percentuais ponderados e a base inteira de cada economia, inclusive as recusas. O gráfico mostra dois temas da pergunta 36. Para conferir a classificação, lemos as 19 tabelas temáticas. Na Itália, família e trabalho aparecem com 43% cada.",
    ),
    limitations: term(
      "The categories overlap. Pew coded partners separately. A person might deeply value a relationship without mentioning it. The US question was longer and online. The other 16 surveys ran by phone. The sample covers advanced economies during the pandemic.",
      "As categorias se sobrepõem. O Pew classificou parceiros afetivos à parte. Uma pessoa pode valorizar muito uma relação sem mencioná-la. A pergunta nos EUA era mais longa e foi feita pela internet. As outras 16 pesquisas foram por telefone. São economias avançadas durante a pandemia.",
    ),
  },
  {
    slug: "world-consumption",
    image: "world",
    audit: "consumption/README.md",
    topic: term("World consumption", "Consumo mundial"),
    name: term("Who pays for final consumption?", "Quem paga pelo consumo final?"),
    question: term(
      "Can economic accounts tell us who chose the product?",
      "As contas nacionais revelam quem escolheu o produto?",
    ),
    description: term(
      "In 2024, households and the nonprofits serving them accounted for final spending equal to 56.6% of world GDP. A person and a shopping agent acting for them can leave the same entry in the accounts.",
      "Em 2024, o consumo final das famílias e das instituições sem fins lucrativos que as atendem equivaleu a 56,6% do PIB mundial. Uma pessoa e um agente que compra por ela podem deixar o mesmo registro nas contas.",
    ),
    period: both("1970–2024"),
    type: "line",
    x: year,
    legend: term(
      "Final consumption expenditure as a share of world GDP",
      "Despesa de consumo final em relação ao PIB mundial",
    ),
    series: [
      term("Households and serving nonprofits", "Famílias e entidades a seu serviço"),
      term("General government", "Governo geral"),
    ],
    suffix: "%",
    decimals: 1,
    max: 80,
    step: 20,
    rows: facts.consumption.map((r) => ({
      key: r.year,
      label: both(r.year),
      values: [r.households, r.government],
    })),
    sources: ["finalHouseholds", "finalGovernment", "accounts"],
    method: term(
      "We checked each published World Bank share against a second export of the same release. Both series cover 55 consecutive years. The 2025 household figure was missing in the December 2026 release. GDP also includes investment and net exports.",
      "Conferimos cada percentual publicado pelo Banco Mundial em uma segunda exportação da mesma edição. As duas séries cobrem 55 anos consecutivos. Faltava o valor de 2025 para as famílias na edição de dezembro de 2026. O PIB também inclui investimento e exportações líquidas.",
    ),
    limitations: term(
      "The sector that pays can differ from the beneficiary. The accounts include services without a checkout, such as imputed rent. Neither series identifies who chose an item, whose income funded a particular order or how much an agent could spend on its own.",
      "Quem paga pode ser diferente de quem recebe. As contas incluem serviços sem compra em loja, como o aluguel imputado. As séries não identificam quem escolheu o item, de qual renda veio o dinheiro do pedido ou quanto um agente pôde gastar sozinho.",
    ),
  },
  {
    slug: "extinction-beliefs",
    image: "world",
    audit: "extinction/README.md",
    topic: term("Extinction, any cause", "Extinção por qualquer causa"),
    name: term(
      "How likely did people think human extinction was?",
      "Que chance as pessoas atribuíram à extinção humana?",
    ),
    question: term(
      "How much did estimates differ within each US sample?",
      "Quanto as estimativas variaram dentro de cada amostra dos EUA?",
    ),
    description: term(
      "Two US surveys asked about humanity dying out permanently within the next 100 years, from any cause. Both groups gave a median answer of 5%. The range of opinions was wide.",
      "Duas pesquisas nos EUA perguntaram sobre a extinção definitiva da humanidade nos 100 anos seguintes, por qualquer causa. As respostas variaram bastante. Nas duas amostras, a mediana foi de 5%.",
    ),
    period: term("Two US samples", "Duas amostras dos EUA"),
    type: "distribution",
    legend: term(
      "Personal estimates for the next 100 years, any cause",
      "Estimativas pessoais para os 100 anos seguintes, por qualquer causa",
    ),
    x: term("Survey date and sample size", "Data da pesquisa e tamanho da amostra"),
    series: percentiles,
    suffix: "%",
    decimals: 1,
    max: 40,
    step: 10,
    rows: facts.panels.map((r) => forecasts(r.study, extinctionStudies, r)),
    sources: ["extinctionStudy", "extinctionFiles"],
    method: term(
      "We applied the authors’ sample filters for studies 1a and 2 and checked the question in each questionnaire. We sorted the answers and calculated each group’s median and quartiles. The event requires that no human ever live again. The century starts at the survey date.",
      "Aplicamos os critérios dos autores aos estudos 1a e 2 e conferimos os dois questionários. Ordenamos as respostas e calculamos a mediana e os quartis de cada grupo. A pergunta supõe que nenhum ser humano volte a existir. O prazo começa na data de cada pesquisa.",
    ),
    limitations: term(
      "These volunteers estimated a risk. The bars show how their answers varied. The samples differ and cannot establish a trend or isolate AI. In 2022 the file contains 213 rows and the paper reports 198 recruits. The authors’ filters recover the reported 185 participants and summary statistics.",
      "As barras mostram quanto as estimativas dos participantes variaram. As amostras são distintas e não permitem estabelecer uma tendência ou isolar o risco da IA. Em 2022, o arquivo tem 213 linhas e o artigo informa 198 recrutados. Os filtros dos autores reproduzem os 185 participantes da análise e suas estatísticas.",
    ),
  },
  {
    slug: "ai-risk-forecasts",
    image: "orbit",
    audit: "xpt/README.md",
    topic: term("Forecasts to 2100", "Previsões até 2100"),
    name: term(
      "What odds did forecasters give the same event?",
      "Que chances os participantes deram ao mesmo evento?",
    ),
    question: term(
      "How far apart were the predictions?",
      "Quanto as previsões divergiram?",
    ),
    description: term(
      "A tournament asked about AI causing human extinction or a world population below 5,000 by the end of 2100. Even within each group, participants’ estimates varied widely.",
      "Um torneio perguntou sobre a chance de a IA causar a extinção humana ou reduzir a população mundial a menos de 5 mil até o fim de 2100. As estimativas variaram até dentro de cada grupo.",
    ),
    period: term("Forecasts made in 2022", "Previsões feitas em 2022"),
    type: "distribution",
    legend: term(
      "Personal probabilities for extinction or near-extinction caused by AI",
      "Probabilidades atribuídas à extinção ou quase extinção causada por IA",
    ),
    x: term(
      "Tournament group, AI as a cause by 2100",
      "Grupo do torneio, IA como causa até 2100",
    ),
    series: percentiles,
    suffix: "%",
    decimals: 3,
    max: 15,
    step: 5,
    rows: facts.xpt.map((r) => forecasts(r.group, tournament, r)),
    sources: ["xptStudy", "xptQuestion", "xptSource"],
    method: term(
      "We used the last active estimate per person for question 4. For 88 superforecasters the middle two answers were 0.25% and 0.5%. For the 29 experts listing AI among their specialties the middle answer was 3%. We matched both medians to the journal replication table and calculated the quartiles from individual judgments.",
      "Usamos a última estimativa ativa por pessoa na pergunta 4. Entre 88 superprevisores, as duas respostas centrais foram 0,25% e 0,5%. Entre os 29 especialistas que incluíram IA entre suas áreas, a resposta central foi 3%. Conferimos as medianas na tabela de replicação e calculamos os quartis a partir das respostas individuais.",
    ),
    limitations: term(
      "The lines cover the middle half of answers, with the outer quarters omitted. They measure disagreement. They cannot establish the likelihood of extinction alone or the survival of human control. Participants were selected, and AI could be one of several causes.",
      "As linhas cobrem a metade central das respostas e deixam de fora os dois quartos extremos. Mostram a divergência de opiniões. Não estabelecem a chance de extinção isolada nem de preservação do controle humano. Houve seleção dos participantes e a IA podia ser uma entre várias causas.",
    ),
  },
  {
    slug: "researcher-risk-estimates",
    image: "world",
    audit: "grace/README.md",
    topic: term("Researchers’ beliefs", "Estimativas de pesquisadores"),
    name: term(
      "Extinction or a permanent loss of power",
      "Extinção ou perda permanente de poder",
    ),
    question: term(
      "What did researchers predict under three different wordings?",
      "O que os pesquisadores estimaram diante de três perguntas diferentes?",
    ),
    description: term(
      "The survey combined extinction with an equally severe, permanent loss of human power. Two questions gave no deadline. A third asked about the next 100 years.",
      "A pesquisa juntou extinção e perda igualmente grave e permanente de poder humano. Duas perguntas não fixaram prazo. A terceira tratou dos 100 anos seguintes.",
    ),
    period: term("October 2023", "Outubro de 2023"),
    type: "distribution",
    legend: term(
      "Personal probabilities for the combined outcome",
      "Probabilidades atribuídas ao evento combinado",
    ),
    x: term(
      "Cause and time window, extinction or lasting severe loss of power",
      "Causa e prazo, extinção ou perda grave e permanente de poder",
    ),
    series: percentiles,
    suffix: "%",
    decimals: 1,
    max: 40,
    step: 10,
    rows: facts.grace.map((r) => forecasts(r.item, wordings, r)),
    sources: ["espai", "espaiQuestions", "espaiTable"],
    method: term(
      "Each author saw at most one version. We checked 2,637 answers against two copies of the same survey. For each version we calculated the median and the 25th and 75th percentiles, interpolating between neighboring answers when needed. Sample sizes count valid answers to that item.",
      "Cada autor viu no máximo uma versão. Conferimos 2.637 respostas em duas cópias da mesma pesquisa. Em cada versão, calculamos a mediana e os percentis 25 e 75, interpolando respostas vizinhas quando necessário. As amostras contam respostas válidas por pergunta.",
    ),
    limitations: term(
      "The second question asks whether an inability to control advanced AI would cause the combined outcome. It cannot isolate the chance of losing control. Different people answered each wording. Nonresponse, framing and round-number guesses can all matter. These ranges describe respondents’ beliefs.",
      "A segunda pergunta trata da chance de a incapacidade de controlar a IA causar o evento combinado. Ela não isola a chance de perder o controle. Pessoas diferentes responderam a cada versão. Ausências, formulação e preferência por números redondos podem influir. As faixas descrevem opiniões.",
    ),
  },
];
