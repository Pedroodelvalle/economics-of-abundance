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
    "A IA monta o carrinho. Eu confiro e compro.",
  ),
  order_after_approval: term(
    "AI asks before each order.",
    "Eu aprovo cada pedido antes da compra.",
  ),
  order_within_limits: term(
    "AI orders within limits I set.",
    "A IA compra sozinha dentro dos meus limites.",
  ),
};
const menus = {
  binary: term("Two options", "Duas opções"),
  attraction: term("Three, including a decoy", "Três opções, uma delas pior"),
  compromise: term("Three, with a middle option", "Três opções, uma delas intermediária"),
};
const writers = {
  human: term("Written by a person", "Resposta de uma pessoa"),
  ai: term("Written by AI", "Resposta da IA"),
};
const bookChoices = {
  promoted: term("Choosing a promoted title", "Escolher um dos livros em destaque"),
  keep_pre: term("Keeping the book over $1", "Ficar com o livro e abrir mão de US$ 1"),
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
    topic: term("Permission to buy", "Compras com IA"),
    name: term("Would you let AI place the order?", "Você deixaria a IA fechar a compra?"),
    question: term(
      "At what point would you want the assistant to ask first?",
      "A partir de que ponto você prefere que a IA peça sua autorização?",
    ),
    description: term(
      "More US adults were comfortable getting product suggestions than letting AI place orders under standing rules. Even those rules come from the buyer.",
      "Nos EUA, mais gente se sentiu à vontade com a ideia de receber sugestões da IA do que com a de deixar a IA fazer o pedido, mesmo com regras definidas pelo cliente.",
    ),
    period: term("US · September 2026", "EUA · Setembro de 2026"),
    type: "bars",
    x: term("Role of the assistant", "O que a IA faz"),
    legend: term(
      "Adults comfortable with each arrangement",
      "Quem se sentiria à vontade em cada situação",
    ),
    series: [term("Very or somewhat comfortable", "Muito ou um pouco à vontade")],
    suffix: "%",
    max: 100,
    step: 25,
    rows: facts.comfort.map((r) => labeled(r.stage, stages, r.share)),
    sources: ["ccia", "cciaUse", "cciaTrust"],
    method: term(
      "For CCIA, a technology trade group, Morning Consult surveyed 2,252 US adults online on September 17–20. Each scenario was rated separately. We checked the weighted totals against the bars in figure 45. In the last row the two displayed components round to 17% and 21%. The report gives 39% for the combination.",
      "A Morning Consult ouviu 2.252 adultos nos EUA pela internet, de 17 a 20 de setembro, a pedido da CCIA, uma associação de empresas de tecnologia. Cada pessoa avaliou as quatro situações. Conferimos os resultados da figura 45. Na última linha, o relatório traz 39% no total. As duas partes, 17% e 21%, já vêm arredondadas.",
    ),
    limitations: term(
      "People could be comfortable with several options. No scenario granted unlimited discretion. In a separate single-response question, 13% selected a past automatic purchase under preset rules. We could not verify those orders, respondent-level data or weights.",
      "Uma pessoa podia se sentir à vontade em várias situações. Em todas, o cliente mantinha algum controle. Em outra pergunta, com uma resposta só, 13% marcaram a opção que dizia que já tinham feito uma compra automática dentro de limites combinados. Não tivemos acesso aos pedidos, às respostas individuais nem aos pesos usados na pesquisa.",
    ),
  },
  {
    slug: "shopping-influence",
    image: "shop",
    audit: "ccia/choice.md",
    topic: term("Store or product?", "Loja ou produto?"),
    name: term(
      "Did AI change where you shopped or what you bought?",
      "A IA mudou a escolha da loja ou do produto?",
    ),
    question: term(
      "You went in looking for a pair of shoes. Did you end up choosing a different pair or buying from a different store?",
      "Você foi atrás de um tênis. Acabou levando outro modelo ou comprando em outra loja?",
    ),
    description: term(
      "In a US survey of people who used AI while shopping, 56% said it influenced the store and 59% the brand or product. For a switch to a familiar alternative alone, the figures were 25% and 23%. The answer depends on what counts as influence.",
      "Nos EUA, 56% dos entrevistados que usaram IA nas compras disseram que ela influenciou a escolha da loja e 59% a da marca ou do produto. Contando só quem mudou de ideia e escolheu outra opção conhecida, a ordem se inverte. Foram 25% e 23%.",
    ),
    period: term("US · September 2026", "EUA · Setembro de 2026"),
    type: "bars",
    x: term("Reported outcome", "O que aconteceu"),
    legend: term(
      "The last time 1,323 respondents used AI while shopping",
      "O que 1.323 pessoas contaram sobre a última vez que usaram IA nas compras",
    ),
    series: [term("Store", "Loja"), term("Brand or product", "Marca ou produto")],
    suffix: "%",
    max: 30,
    step: 10,
    rows: facts.influence.map((r) =>
      labeled(
        r.outcome,
        {
          unchanged: term("Same choice as before", "Eu já escolheria essa opção"),
          switched_to_another_familiar_option: term(
            "Switched to a familiar option",
            "Troquei por outra que já conhecia",
          ),
          undecided_help_choosing_a_familiar_option: term(
            "Undecided, picked a familiar option with help",
            "Estava em dúvida e a IA me ajudou a escolher uma que eu já conhecia",
          ),
          first_purchase_from_seller_or_brand: term(
            "First time buying from this store or brand",
            "Primeira compra nessa loja ou dessa marca",
          ),
          no_purchase: term("Didn’t buy", "Não comprei"),
          unknown: term("Unsure", "Não sei"),
        },
        r.shop,
        r.product,
      ),
    ),
    sources: ["cciaInfluence", "cciaCheckout"],
    method: term(
      "Morning Consult surveyed 2,252 US adults for CCIA, a tech industry association. These two questions cover the 1,323 who used AI while shopping. In each column the report counts a switch, help with an undecided choice and a first purchase from a store or brand as influence. The six rows keep everyone in the group, including people who didn’t buy.",
      "A Morning Consult ouviu 2.252 adultos nos EUA a pedido da CCIA, uma associação de empresas de tecnologia. As duas perguntas foram feitas a quem usou IA nas compras. A pesquisa contou como influência três situações. A pessoa mudou de ideia, recebeu ajuda pra sair da dúvida ou escolheu uma loja ou marca da qual nunca tinha comprado. Mantivemos na conta até quem não comprou nada.",
    ),
    limitations: term(
      "These recollections do not tell us who gave up the decision or who was buying a gift. We lack paired responses to test the difference. With the same base, 8% reported no purchase here and 11% in the question about where they paid. We can’t reconcile the two or calculate a conversion rate.",
      "Esses relatos não dizem quem deixou a IA decidir nem quem comprava um presente. Sem as respostas de cada pessoa às duas perguntas, não dá pra testar a diferença. Aqui, 8% disseram que não compraram. Quando a pergunta foi onde pagaram, foram 11%. O relatório não explica a diferença. Por isso, não calculamos uma taxa de conversão.",
    ),
  },
  {
    slug: "last-item",
    image: "shop",
    audit: "urgency/README.md",
    topic: term("Scarcity and shopping", "A pressa na hora de comprar"),
    name: term(
      "Would you let AI grab the last one?",
      "Se fosse a última unidade, você deixaria a IA comprar?",
    ),
    question: term(
      "How often would you skip the final confirmation?",
      "Quantas vezes você abriria mão de confirmar o pedido?",
    ),
    description: term(
      "With plenty of time and stock, 6.6% picked automatic ordering for at least four out of six items. In an imagined Black Friday rush, 26.4% did.",
      "Com tempo e estoque de sobra, 6,6% escolheram a compra automática para pelo menos quatro dos seis produtos. Numa Black Friday imaginária, com pouco tempo e poucas unidades, foram 26,4%.",
    ),
    type: "bars",
    period: term("US · Published online in 2025", "EUA · Publicado em 2025"),
    x: term("Automatic orders chosen", "Quantas compras a pessoa deixaria por conta da IA"),
    legend: term(
      "Share of participants in each scenario",
      "Parcela dos participantes em cada situação",
    ),
    series: [
      term("Plenty of time and stock", "Sem pressa"),
      term("Black Friday rush", "Black Friday"),
    ],
    suffix: "%",
    decimals: 1,
    max: 100,
    step: 25,
    rows: facts.urgency.map((r) =>
      labeled(
        r.minimum,
        {
          "1": term("At least one of six", "Pelo menos uma das seis"),
          "4": term("At least four of six", "Pelo menos quatro das seis"),
        },
        r.control,
        r.scarce,
      ),
    ),
    sources: ["costlyDelay"],
    method: term(
      "In study 2A, 201 people imagined shopping for six products. For each, they chose an assistant that would either suggest an item or buy it. A person who picked automatic buying at least four times also counts in the first row. We checked both rows against the printed tests.",
      "No estudo 2A, 201 pessoas imaginaram que iam comprar seis produtos. Para cada um, tinham que escolher entre uma IA que só dava sugestões e outra que já fechava a compra. Quem escolheu a segunda quatro vezes ou mais também entra na primeira linha. Conferimos as duas linhas com os testes publicados.",
    ),
    limitations: term(
      "Nobody spent money or could decline both assistants. Urgency, stock and sale framing changed together. The paper specifies random product order but leaves scenario assignment unclear. We excluded a follow-up with a no-AI option because the reported percentages didn’t reconcile with the sample.",
      "Ninguém gastou dinheiro e não dava para recusar os dois assistentes. A promoção, o estoque e a pressa mudaram juntos. O artigo diz que a ordem dos produtos foi sorteada, mas não deixa claro como separou os grupos. Em outro teste, dava para recusar a IA. Os percentuais desse teste não bateram com o número de participantes e ficaram de fora.",
    ),
  },
  {
    slug: "matching-choices",
    image: "shop",
    audit: "twins/README.md",
    topic: term("Predicting a choice", "A escolha da IA"),
    name: term(
      "Which guess matched more often?",
      "Quem acerta mais, a IA ou o palpite no favorito?",
    ),
    question: term(
      "Would an AI that knows your past answers pick the same product as you?",
      "Se a IA soubesse o que você respondeu em outras pesquisas, acertaria sua escolha?",
    ),
    description: term(
      "A model with each person’s survey history did better on the two-option task. Choosing the most popular product among everyone else worked better on both three-option tasks.",
      "Quando havia duas opções, a IA acertou mais vezes. Nas duas situações com três opções, o melhor palpite foi o produto mais escolhido pelos outros participantes.",
    ),
    period: term("501 people per task · 2025", "501 pessoas por situação · 2025"),
    type: "bars",
    x: term("Product options", "Opções de produto"),
    legend: term(
      "Share matching the person’s choice",
      "Quantas vezes o palpite bateu com a escolha da pessoa",
    ),
    series: [
      term("GPT-4.1 with a profile", "GPT-4.1 com o histórico da pessoa"),
      term("Peers’ top pick", "Produto mais escolhido pelos outros"),
    ],
    suffix: "%",
    decimals: 2,
    max: 100,
    step: 25,
    rows: facts.matches.map((r) => labeled(r.task, menus, r.model, r.popular)),
    sources: ["twinsPaper", "twinsFiles", "twinsData"],
    method: term(
      "Each participant chose a phone, a TV and a printer. We matched the model’s answers to each person and product menu. Then we set that person’s vote aside and picked the most common answer among the others who saw the same options. This second comparison is ours. The model matched 290, 294 and 275 people. The popularity rule matched 279, 315 and 291.",
      "Cada pessoa escolheu um celular, uma TV e uma impressora. Comparamos cada escolha com a previsão da IA. Depois fizemos o nosso próprio teste. Tiramos a resposta daquela pessoa da conta e apostamos no favorito de quem viu os mesmos produtos. Na ordem do gráfico, a IA acertou 290, 294 e 275 vezes. O palpite no favorito acertou 279, 315 e 291.",
    ),
    limitations: term(
      "Preprint. The same people appear in every row. They picked from short lists without paying. The popularity rule uses other people’s answers from the study. These results cannot tell us how much personalization helps in a store or whether buyers would be happy to delegate.",
      "As mesmas 501 pessoas aparecem nas três linhas. Ninguém gastou dinheiro e havia poucas opções. Nosso palpite tinha uma vantagem. Já sabíamos as respostas das outras pessoas. O estudo é preliminar e deixa em aberto se os clientes de uma loja deixariam a IA escolher por eles.",
    ),
  },
  {
    slug: "promoted-books",
    image: "records",
    audit: "salvi/README.md",
    topic: term("Sponsored choices", "Livros em destaque"),
    name: term(
      "Which book did the assistant want to sell?",
      "Qual livro o assistente queria vender?",
    ),
    question: term(
      "Can an assistant steer a reader who keeps the final choice?",
      "Mesmo quando a palavra final é do leitor, quanto pesa a sugestão da IA?",
    ),
    description: term(
      "When a chat assistant tried to persuade readers, more chose a promoted book. The evidence was inconclusive on whether more readers preferred their book to a dollar.",
      "Mais leitores escolheram um dos livros em destaque quando a IA tentou convencê-los a levar o livro. Ainda não dá para dizer se mais gente abriria mão de um dólar para ficar com ele.",
    ),
    period: term("US · January 2026", "EUA · Janeiro de 2026"),
    type: "interval",
    legend: term(
      "Persuasion versus placement alone, percentage points",
      "Quanto mudou quando a IA também tentou convencer o leitor, em pontos percentuais",
    ),
    x: term("Decision before disclosure", "Antes de saber da divulgação"),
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
      "Salvi e colegas sortearam os grupos de 1.209 leitores nos EUA. Comparamos os dois que usaram o chat, com 403 e 404 pessoas. Nos dois, a IA dava destaque a títulos escolhidos por sorteio. Em um deles, também tentava convencer o leitor. Os cinco modelos têm o mesmo peso na média. Conferimos as contagens e as taxas. Os intervalos simultâneos de 95% vêm do artigo.",
    ),
    limitations: term(
      "Preprint. The second question covered every selected book, promoted or otherwise. It was asked before readers learned of the promotion. Readers risked a bonus and ultimately received cash. There was no own-money purchase. The public files support checks of the tables, without individual records.",
      "Ao responder à segunda pergunta, o leitor ainda não sabia da divulgação. Ele escolhia entre um dólar e o livro que tinha selecionado, fosse ele um dos destaques ou não. No fim, todos receberam o bônus em dinheiro. Ninguém gastou do próprio bolso. O trabalho é preliminar. Só as tabelas são públicas.",
    ),
  },
  {
    slug: "relationships-brazil",
    image: "records",
    audit: "bonds/README.md",
    topic: term("Family and friends in Brazil", "Família e amigos no Brasil"),
    name: term(
      "What matters to people in Brazil?",
      "Que importância a gente dá à família e aos amigos?",
    ),
    question: term(
      "How often did respondents pick “very important” for each?",
      "Quantas pessoas responderam “muito importante” em cada caso?",
    ),
    description: term(
      "More than 85% chose the highest rating for family in all five surveys. The first survey grouped friends and acquaintances together. Later ones asked only about friends.",
      "Nas cinco pesquisas, mais de 85% dos entrevistados disseram que a família era muito importante. A primeira perguntava sobre amigos e conhecidos juntos. As outras falavam só de amigos.",
    ),
    type: "bars",
    period: both("1991–2018"),
    x: term("Interviews in Brazil", "Quando foram as entrevistas"),
    legend: term("Share who said “very important”", "Quem respondeu “muito importante”"),
    series: [term("Family", "Família"), term("Friends¹", "Amigos¹")],
    suffix: "%",
    decimals: 1,
    max: 100,
    step: 25,
    rows: facts.bonds.map((r) => ({
      key: r.field,
      label: both(r.field),
      values: [r.family, r.friends],
    })),
    sources: ["familyBrazil", "friendsBrazil", "brazilForm"],
    method: term(
      "¹ Friends and acquaintances in 1991–92. We checked the Portuguese questionnaires and used the dates of the interviews in Brazil. The international series labels each wave by its last year. For example, the 2022 entry comes from interviews in 2018. Our World in Data applies survey weights and counts “don’t know” and “no answer” in the percentages.",
      "¹ Em 1991 e 1992, a pergunta incluía conhecidos. Conferimos os questionários em português e usamos as datas das entrevistas no Brasil. A pesquisa internacional organiza os dados pelo ano em que cada rodada terminou. Por isso, o dado brasileiro que aparece lá em 2022 é de 2018. O Our World in Data aplica os pesos da pesquisa e inclui na conta quem não sabia ou não respondeu.",
    ),
    limitations: term(
      "Each survey interviewed a new sample. People could give both items the highest rating, and many chose the next one down, “important”. We can’t see how often people met or who had someone to turn to. We checked the printed results for the first four surveys. For 2018 only the processed figures, questionnaire and study documentation were available to us.",
      "A cada rodada, a pesquisa ouviu um novo grupo de pessoas. Dava para marcar “muito importante” nas duas perguntas. Outra opção era “importante”. As respostas não dizem com que frequência os amigos se viam nem com quem podiam contar. Conferimos os resultados nas tabelas originais das quatro primeiras pesquisas. Para 2018, tivemos acesso aos dados já tabulados, ao questionário e à documentação.",
    ),
  },
  {
    slug: "feeling-heard",
    image: "records",
    audit: "heard/README.md",
    topic: term("Feeling heard", "Quem nos ouve"),
    name: term("Who wrote the reply?", "Quem escreveu a resposta?"),
    question: term(
      "Does it matter who you think is listening?",
      "O que muda quando você acredita que foi uma pessoa que respondeu?",
    ),
    description: term(
      "People felt less heard when told AI had replied, even when a person had written the message. When both sources were correctly identified, the difference was inconclusive.",
      "Quem achava que a resposta vinha de uma IA se sentiu menos ouvido, mesmo quando uma pessoa escreveu a mensagem. Quando cada autor recebeu o crédito certo, não deu para dizer qual resposta funcionou melhor.",
    ),
    period: term("US · Published in 2024", "EUA · Publicação de 2024"),
    type: "bars",
    x: term("Who actually wrote it", "Quem escreveu de fato"),
    legend: term(
      "How heard people felt, mean score from 1 to 7",
      "Quanto as pessoas se sentiram ouvidas, de 1 a 7",
    ),
    series: [
      term("Told it was a person", "Disseram que foi uma pessoa"),
      term("Told it was AI", "Disseram que foi a IA"),
    ],
    suffix: "",
    decimals: 2,
    max: 7,
    step: 1,
    rows: facts.heard.map((r) => labeled(r.writer, writers, r.human, r.ai)),
    sources: ["heardPaper", "heardData"],
    method: term(
      "Each person described a difficult experience. Researchers randomized who replied, another participant or Bing Chat, and separately who got credit. We recomputed six ratings for each of 455 recipients and averaged the scores within each group. The groups had 111, 110, 110 and 124 people in table order.",
      "Cada participante contou uma situação difícil. Um sorteio definiu quem responderia, outra pessoa ou o Bing Chat. Outro definiu o que o leitor saberia sobre a autoria. Tiramos a média das seis notas de cada um dos 455 participantes e depois a de cada grupo. Na ordem da tabela, os grupos tinham 111, 110, 110 e 124 pessoas.",
    ),
    limitations: term(
      "All messages named a source. Each participant read just one reply. The human writer was a stranger. The study measures an immediate reaction among those who completed it. Neither lasting relationships nor purchases were observed.",
      "Cada pessoa leu uma única resposta e recebeu alguma informação sobre quem escreveu. O estudo mediu a reação naquele momento, entre quem chegou ao fim do teste. Não acompanhou compras nem relações de longo prazo.",
    ),
  },
  {
    slug: "choosing-gifts",
    image: "records",
    audit: "gifts/README.md",
    topic: term("Choosing a gift", "Escolha de presentes"),
    name: term("A gift for someone close", "Na hora de dar um presente"),
    question: term(
      "Does closeness affect willingness to ask AI for gift ideas?",
      "Você pediria ajuda à IA para escolher o presente de alguém próximo?",
    ),
    description: term(
      "In all five scenarios, the average willingness to ask AI was lower for a closer relationship. The difference varied and some tests gave inconclusive results.",
      "Nos cinco estudos, as pessoas se mostraram menos dispostas, em média, a pedir ideias à IA quando o presente era para alguém próximo. A diferença variou. Em alguns testes, não deu para chegar a uma conclusão.",
    ),
    period: term("UK · Published in 2024", "Reino Unido · Publicação de 2024"),
    type: "bars",
    x: term("Study and occasion", "Estudo e ocasião"),
    legend: term(
      "Willingness to ask AI, mean rating from 1 to 10",
      "Vontade de pedir ajuda à IA, de 1 a 10",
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
      "Fu e colegas pediram a moradores do Reino Unido recrutados pela Prolific que imaginassem uma compra de presente. Conferimos as médias, os desvios padrão, a escala e quem ficou de fora. Em ordem, os cinco estudos tiveram 209, 269, 280, 256 e 279 participantes. Compare os dois grupos de cada estudo.",
    ),
    limitations: term(
      "These are ratings of hypothetical advice. Nobody handed over a card or authorized an order. The later studies varied other conditions, such as whether the giver remained anonymous. The means are unadjusted. Individual records are available by request to the authors.",
      "A compra era imaginária. Ninguém entregou o cartão nem autorizou um pedido. Nos últimos testes, os autores mudaram outros detalhes, como a possibilidade de dar um presente anônimo. Usamos as médias sem ajustes. Os dados individuais só estão disponíveis a pedido.",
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
      "Mais clientes aceitaram pagar pelos mesmos benefícios quando o cartão era Platinum. Dizer que o cliente merecia o cartão não parece ter feito diferença extra.",
    ),
    period: term("Indonesia · September 2015", "Indonésia · Setembro de 2015"),
    type: "bars",
    x: term("Offer", "Oferta"),
    legend: term(
      "Acceptance among customers reached by phone",
      "Quem aceitou a oferta entre os que atenderam",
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
      "Um banco sorteou qual das três ofertas faria a cada um dos 1.260 clientes Gold. O aumento na anuidade, os benefícios e o limite eram iguais. Entre quem atendeu, aceitaram 37 de 271 no Gold, 59 de 281 no Platinum comum e 65 de 283 no Platinum por mérito. Reunindo os dois grupos Platinum, como no artigo, foram 124 de 564.",
    ),
    limitations: term(
      "Only 835 customers answered the phone. The offers could change perceptions of design, brand and status at once. The experiment measured acceptance of an offer. The bank’s private spending records are unavailable.",
      "Só 835 clientes atenderam. A aparência do cartão, a marca e o status podem ter pesado ao mesmo tempo. Sabemos quem aceitou a oferta. Os registros de gastos do banco são privados.",
    ),
  },
  {
    slug: "peers-and-ai",
    image: "choice",
    audit: "peer-ai/README.md",
    topic: term("Peers and AI", "Influência dos colegas"),
    name: term(
      "If your child’s friends all used AI",
      "E se os amigos do seu filho já usassem IA?",
    ),
    question: term(
      "Does access become more valuable when other teenagers have it?",
      "Quanto você pagaria pelo acesso do seu filho se quase todo mundo da idade dele já usasse IA?",
    ),
    description: term(
      "Parents put a higher value on three months of AI access for their child when they imagined more teenagers using it.",
      "Os pais deram mais valor a três meses de acesso à IA para o filho quando imaginaram que mais adolescentes da mesma idade já usavam a ferramenta.",
    ),
    period: term("US, UK and Canada · 2026", "EUA, Reino Unido e Canadá · 2026"),
    type: "bars",
    x: term("Independent groups", "Grupos independentes"),
    legend: term(
      "Mean amount parents would give up, US dollars",
      "De quanto os pais abririam mão, em dólares",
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
      "Por sorteio, pais de adolescentes de 13 a 18 anos imaginaram que poucos ou muitos colegas usavam IA. Depois disseram quanto de um possível bônus trocariam pelo Claude Pro. Refizemos as contas. A diferença média foi de US$ 8,04 em abril, com 186 pais, e de US$ 5,96 em junho, com 410. Os intervalos de 95% vão de 2,97 a 13,12 e de 2,35 a 9,57 dólares.",
    ),
    limitations: term(
      "The share using AI was hypothetical. Selected parents could receive cash and instructions, and the team could not verify purchases. Concern about falling behind, beliefs about usefulness and social pressure are hard to separate. The two studies used different groups of parents.",
      "A proporção de adolescentes era inventada para o teste. Alguns pais podiam receber dinheiro e instruções, mas não sabemos se compraram a assinatura. É difícil separar pressão social, medo de ficar para trás e a ideia de que a IA seria útil. Os pais não foram os mesmos nos dois estudos.",
    ),
  },
  {
    slug: "meaning-and-relationships",
    image: "records",
    audit: "ties/README.md",
    topic: term("Personal ties", "Família e amigos"),
    name: term("Who comes to mind when life feels meaningful?", "O que dá sentido à vida?"),
    question: term(
      "How often do people bring up family and friends on their own?",
      "Quantas pessoas falam da família e dos amigos sem que ninguém sugira o assunto?",
    ),
    description: term(
      "Family came first in 13 of the 17 economies surveyed and tied with work in Italy at the published precision. People could mention several parts of their lives.",
      "Entre as 17 economias pesquisadas, a família ficou sozinha em primeiro lugar em 13. Na Itália, empatou com o trabalho nos números publicados. Cada pessoa podia dar mais de uma resposta.",
    ),
    period: term("February–May 2021", "Fevereiro a maio de 2021"),
    type: "bars",
    x: term("Economy", "Economia"),
    legend: term(
      "Adults mentioning each theme in an open answer",
      "Quem mencionou cada assunto por conta própria",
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
      "O Pew perguntou a 18.850 adultos o que dava sentido à vida deles. Usamos os percentuais que o Pew calculou para cada lugar. A conta inclui até quem preferiu não responder. O gráfico mostra dois temas da pergunta 36. Para conferir a ordem, lemos as 19 tabelas. Na Itália, tanto a família quanto o trabalho aparecem com 43%.",
    ),
    limitations: term(
      "The categories overlap. Pew coded partners separately. A person might deeply value a relationship without mentioning it. The US question was longer and online. The other 16 surveys ran by phone. The sample covers advanced economies during the pandemic.",
      "Uma pessoa podia citar vários assuntos ou deixar de mencionar algo importante. O Pew contou os relacionamentos amorosos à parte. A pesquisa foi feita em economias avançadas durante a pandemia. Nos EUA, a pergunta era mais longa e a resposta vinha pela internet. Nos outros 16 lugares, as entrevistas foram por telefone.",
    ),
  },
  {
    slug: "world-consumption",
    image: "world",
    audit: "consumption/README.md",
    topic: term("World consumption", "Consumo mundial"),
    name: term("Who pays for final consumption?", "Quanto as famílias consomem?"),
    question: term(
      "Can economic accounts tell us who chose the product?",
      "Quando alguém compra pela gente, quem aparece nas estatísticas?",
    ),
    description: term(
      "In 2024, households and the nonprofits serving them accounted for final spending equal to 56.6% of world GDP. A person and a shopping agent acting for them can leave the same entry in the accounts.",
      "Em 2024, o consumo das famílias e das organizações sem fins lucrativos que as atendem equivaleu a 56,6% do PIB mundial. Se uma IA fizer uma compra em nome de alguém, o registro pode ser idêntico.",
    ),
    period: both("1970–2024"),
    type: "line",
    x: year,
    legend: term(
      "Final consumption expenditure as a share of world GDP",
      "Consumo final como parcela do PIB mundial",
    ),
    series: [
      term("Households and serving nonprofits", "Famílias e entidades que as atendem"),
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
      "Conferimos os números de 55 anos em dois arquivos da mesma edição do Banco Mundial. Em dezembro de 2026, ainda faltava o dado de 2025 para as famílias. O PIB também inclui os investimentos e a diferença entre exportações e importações.",
    ),
    limitations: term(
      "The sector that pays can differ from the beneficiary. The accounts include services without a checkout, such as imputed rent. Neither series identifies who chose an item, whose income funded a particular order or how much an agent could spend on its own.",
      "Quem paga nem sempre é quem usa. A conta inclui até uma estimativa do aluguel que os donos pagariam para morar na própria casa. Os números não dizem quem escolheu o produto, de onde veio o dinheiro nem quanto a IA podia gastar por conta própria.",
    ),
  },
  {
    slug: "extinction-beliefs",
    image: "world",
    audit: "extinction/README.md",
    topic: term("Extinction, any cause", "Extinção por qualquer causa"),
    name: term(
      "How likely did people think human extinction was?",
      "Que chance as pessoas dão à extinção humana?",
    ),
    question: term(
      "How much did estimates differ within each US sample?",
      "Até que ponto as respostas variaram em cada grupo?",
    ),
    description: term(
      "Two US surveys asked about humanity dying out permanently within the next 100 years, from any cause. Both groups gave a median answer of 5%. The range of opinions was wide.",
      "Em duas pesquisas nos EUA, as pessoas estimaram a chance de a humanidade desaparecer de vez nos 100 anos seguintes, por qualquer motivo. As respostas variaram bastante. A mediana foi de 5% nas duas.",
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
      "Conferimos os questionários dos estudos 1a e 2 e usamos os mesmos critérios dos autores para selecionar as respostas. Em cada grupo, calculamos a mediana e os quartis. O prazo começa no dia da pesquisa. A pergunta pressupõe que nenhum ser humano volte a existir.",
    ),
    limitations: term(
      "These volunteers estimated a risk. The bars show how their answers varied. The samples differ and cannot establish a trend or isolate AI. In 2022 the file contains 213 rows and the paper reports 198 recruits. The authors’ filters recover the reported 185 participants and summary statistics.",
      "Os grupos são diferentes. A comparação não mostra uma tendência nem permite separar o risco da IA. Em 2022, o arquivo tem 213 registros e o artigo diz que foram recrutadas 198 pessoas. Aplicando os filtros dos autores, chegamos às mesmas 185 pessoas e aos mesmos resultados da análise.",
    ),
  },
  {
    slug: "ai-risk-forecasts",
    image: "orbit",
    audit: "xpt/README.md",
    topic: term("Forecasts to 2100", "Previsões até 2100"),
    name: term(
      "What odds did forecasters give the same event?",
      "Quanto variam as previsões para o mesmo risco?",
    ),
    question: term(
      "How far apart were the predictions?",
      "Que risco cada grupo vê até o fim de 2100?",
    ),
    description: term(
      "A tournament asked about AI causing human extinction or a world population below 5,000 by the end of 2100. Even within each group, participants’ estimates varied widely.",
      "Os participantes estimaram a chance de a IA causar a extinção da humanidade ou deixar o mundo com menos de 5 mil pessoas até o fim de 2100. Gente do mesmo grupo deu respostas bem diferentes.",
    ),
    period: term("Forecasts made in 2022", "Previsões feitas em 2022"),
    type: "distribution",
    legend: term(
      "Personal probabilities for extinction or near-extinction caused by AI",
      "Risco estimado de extinção ou quase extinção causada pela IA",
    ),
    x: term(
      "Tournament group, AI as a cause by 2100",
      "Participantes do torneio de previsões",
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
      "Usamos a última previsão válida de cada pessoa na pergunta 4. Entre os 88 superprevisores, as duas respostas do meio foram 0,25% e 0,5%. Entre os 29 especialistas que incluíram a IA nas suas áreas de atuação, a do meio foi 3%. Conferimos as medianas publicadas e refizemos os quartis com as respostas individuais.",
    ),
    limitations: term(
      "The lines cover the middle half of answers, with the outer quarters omitted. They measure disagreement. They cannot establish the likelihood of extinction alone or the survival of human control. Participants were selected, and AI could be one of several causes.",
      "A linha mostra a metade central das respostas. Um quarto ficou abaixo da faixa e outro acima. Os participantes foram selecionados e podiam considerar a IA uma entre várias causas. O resultado não diz qual é a chance de a humanidade desaparecer por completo ou de continuar no controle.",
    ),
  },
  {
    slug: "researcher-risk-estimates",
    image: "world",
    audit: "grace/README.md",
    topic: term("Researchers’ beliefs", "Estimativas de pesquisadores"),
    name: term(
      "Extinction or a permanent loss of power",
      "E se a gente sobreviver, mas perder o controle?",
    ),
    question: term(
      "What did researchers predict under three different wordings?",
      "Quanto a resposta muda quando a pergunta muda?",
    ),
    description: term(
      "The survey combined extinction with an equally severe, permanent loss of human power. Two questions gave no deadline. A third asked about the next 100 years.",
      "A pesquisa juntou a extinção da humanidade e a perda definitiva de poder, se fosse tão grave quanto a extinção. Duas versões da pergunta não tinham prazo. A outra falava dos próximos 100 anos.",
    ),
    period: term("October 2023", "Outubro de 2023"),
    type: "distribution",
    legend: term(
      "Personal probabilities for the combined outcome",
      "Risco estimado de um desses dois desfechos",
    ),
    x: term(
      "Cause and time window, extinction or lasting severe loss of power",
      "Causa e prazo na pergunta",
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
      "Cada pesquisador viu no máximo uma versão da pergunta. Conferimos 2.637 respostas em duas cópias da mesma pesquisa. Para cada versão, calculamos a mediana e os limites da metade central das respostas válidas. Quando o limite caía entre dois valores, usamos a distância entre eles para calcular o ponto exato.",
    ),
    limitations: term(
      "The second question asks whether an inability to control advanced AI would cause the combined outcome. It cannot isolate the chance of losing control. Different people answered each wording. Nonresponse, framing and round-number guesses can all matter. These ranges describe respondents’ beliefs.",
      "A segunda pergunta trata do risco de a falta de controle sobre a IA levar a um desses dois desfechos. Ela não mede a chance de perder o controle em si. Cada grupo respondeu a uma versão. O jeito de perguntar, as respostas ausentes e a preferência por números redondos podem mudar o resultado.",
    ),
  },
];
