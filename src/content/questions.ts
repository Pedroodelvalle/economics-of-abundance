import { term } from "@/lib/locale";

// Keep the order and IDs. Each one has its own public discussion and a test in hypotheses.md.
export const questions = [
  {
    id: "work",
    name: term(
      "Where does the time AI saves us go?",
      "Pra onde vai o tempo que a IA economiza?",
    ),
    answer: term(
      "First, we expect the workday to change shape. An accountant who finishes the books early can take on another client before anyone thinks of shortening her week.",
      "A rotina deve mudar primeiro. Se uma contadora fecha as contas do mês mais cedo, é mais provável que ganhe outro cliente pra atender do que uma tarde de folga.",
    ),
    evidence: term(
      "Across 66 firms, people offered Copilot spent about 82 fewer minutes a week in Outlook. Activity in three work apps outside usual hours fell by 15 minutes. Those figures overlap. On some coding tasks, developers actually took longer with AI.",
      "Num estudo em 66 empresas, quem ganhou acesso ao Copilot passou cerca de 82 minutos a menos por semana no Outlook. Fora do expediente, o tempo em três aplicativos caiu 15 minutos. Um mesmo minuto pode entrar nas duas contas. E há tarefas de programação em que a IA até atrasou quem estava trabalhando.",
    ),
    prediction: term(
      "In a comparable trial, we expect email time to fall by more than half an hour a week. We expect a smaller reduction, if any, in paid hours.",
      "Em outro teste parecido, a gente espera que cada pessoa economize mais de meia hora por semana no e-mail. A jornada paga deve encolher menos que isso ou até continuar igual.",
    ),
    test: term(
      "We’ll look for an independent trial that tracks email and actual paid time for the same workers. A drop of half an hour or more in paid time would go against our prediction. We’d also check quality and work taken home.",
      "Vamos procurar um teste independente que acompanhe o uso do e-mail e o ponto das mesmas pessoas. Se a jornada paga cair meia hora ou mais, erramos a previsão. Também vale conferir a qualidade das entregas e se alguém precisou levar trabalho pra casa.",
    ),
    datasets: ["workday", "developer-time", "world-employment"],
  },
  {
    id: "attention",
    name: term(
      "When the catalogue grows, who gets seen?",
      "Com tanta coisa pra assistir, quem ganha a nossa atenção?",
    ),
    answer: term(
      "A bigger catalogue gives newcomers a shot. So far we see little reason to expect the biggest hits to take a much larger share of the evening.",
      "A gente aposta que vai sobrar espaço pra quem está começando. Um catálogo maior pode dar mais opções ao público sem que os grandes sucessos tomem uma fatia muito maior da audiência.",
    ),
    evidence: term(
      "Netflix listed more titles in the first half of 2026 than a year earlier. The top 100 took about 19% of listed hours both times. On Spotify, monthly playback per active account stayed close to 25 hours from 2019 to 2025.",
      "No primeiro semestre de 2026, a Netflix listou mais títulos do que um ano antes. Nos dois períodos, os 100 mais vistos ficaram com cerca de 19% das horas assistidas. No Spotify, a média mensal ficou perto de 25 horas por conta ativa de 2019 a 2025.",
    ),
    prediction: term(
      "We expect the top 100 to stay below 20% of named Netflix viewing hours in the first half of 2027. We know much less about the people behind those titles.",
      "No primeiro semestre de 2027, nossa aposta é que os 100 mais vistos fiquem abaixo de 20% das horas assistidas na Netflix. Sobre quem produz esses títulos, ainda sabemos pouco.",
    ),
    test: term(
      "We’ll rank by hours, count seasons separately and keep unnamed entries out of both sides of the fraction. A share of 20% or more misses the call. To test opportunity for newcomers, we’d also need to follow first releases by distinct producers in the same market.",
      "Só entram na conta os títulos que a Netflix identifica pelo nome. Vamos ordenar por horas assistidas e contar cada temporada separadamente. Se o resultado chegar a 20%, erramos. Pra saber se quem está começando ganhou espaço, ainda precisamos acompanhar as estreias de produtoras diferentes no mesmo mercado.",
    ),
    datasets: ["netflix-attention", "spotify-supply"],
  },
  {
    id: "agents",
    name: term(
      "Who decides when AI does the shopping?",
      "Quando a IA compra por você, quem decide?",
    ),
    answer: term(
      "We expect shoppers to give up the choice of shop before they give up the choice of gift. The assistant can decide which sellers get a chance even if you approve every payment.",
      "A gente deve deixar a IA escolher a loja bem antes de deixar que ela escolha o presente. Mesmo que você aprove cada pagamento, o assistente já pode ter decidido quais lojas você vai ver.",
    ),
    evidence: term(
      "In a US survey, 56% felt comfortable getting product suggestions from AI. Just 39% felt comfortable letting it place orders within rules they set. In a separate study, people were more willing to hand over checkout when they imagined stock running out.",
      "Nos EUA, 56% dos entrevistados se sentiam à vontade pra receber sugestões de uma IA. Quando ela podia fechar o pedido sozinha dentro de limites combinados, eram 39%. Em outro estudo, mais gente aceitou a compra automática ao imaginar uma promoção com pouco estoque e pouco tempo.",
    ),
    prediction: term(
      "At the same price, more people will let AI choose the shop than the gift. We also expect more delegation on repeat orders and when a chosen item might sell out.",
      "Pelo mesmo preço, mais gente vai topar que a IA escolha a loja do que o presente. Também esperamos que a IA ganhe espaço nas compras de rotina e na hora de garantir a última unidade de um produto.",
    ),
    test: term(
      "Randomly offer to pick the seller for a given gift or the gift at a given shop, with a manual option in both groups. Keep prices, delivery and the number of choices equal. If people delegate the gift at least as often, we’ll reconsider. Test repeat orders and the risk of missing out separately.",
      "Um sorteio define se a IA se oferece pra escolher a loja ou o presente. O preço, o prazo e o número de opções são iguais. Sempre dá pra comprar sem IA. Se a IA for tão requisitada pra escolher o presente quanto a loja, ou até mais, vamos rever a aposta. As compras de rotina e o risco de perder uma oferta entram em testes separados.",
    ),
    datasets: ["shopping-permission", "last-item"],
  },
  {
    id: "distribution",
    name: term(
      "When costs fall, who keeps the difference?",
      "Se produzir custa menos, quem fica com a diferença?",
    ),
    answer: term(
      "The buyer has the best shot when switching is easy. A platform can ask for more when it brings in customers the seller can’t reach anywhere else.",
      "Se é fácil trocar de fornecedor, o cliente tem mais chance de pagar menos. Uma plataforma consegue cobrar mais quando traz compradores que a loja dificilmente alcançaria por outro caminho.",
    ),
    evidence: term(
      "In a trial in Kenya, lower prices passed 22.4% of a temporary cut in maize traders’ costs to buyers. The amount sold also changed. The rest of the saving can’t simply be counted as profit.",
      "Em 60 mercados no Quênia, um subsídio reduziu por um tempo o custo de revender milho. Em média, 22,4% dessa economia chegou ao comprador. A quantidade vendida também mudou. Não dá pra chamar todo o resto de lucro.",
    ),
    prediction: term(
      "Given the same cost cut, we expect a bigger price drop where buyers can move their order history to a competing service.",
      "Se duas lojas economizarem o mesmo valor por produto, o preço deve cair mais naquela em que o cliente puder levar o histórico de compras pra um concorrente.",
    ),
    test: term(
      "Randomize the cost cut and the offer of easy switching across markets. Compare prices after shipping, fees and discounts. Equal or lower pass-through with easy switching would challenge the prediction. We’d need separate accounts to trace platform profit.",
      "A ideia é sortear quais mercados recebem o desconto no custo e quais oferecem a opção de levar o histórico. Vamos comparar o preço final, com frete, taxas e descontos. Se facilitar a troca não aumentar o repasse, a previsão perde força. Pra saber quem lucrou, precisamos ver as contas de cada lado.",
    ),
    datasets: ["lower-prices", "ebay-distribution"],
  },
  {
    id: "trust",
    name: term(
      "Is it worth working with the same creator twice?",
      "Vale a pena trabalhar de novo com o mesmo criador?",
    ),
    answer: term(
      "We’d try it when someone can show what happened after months of use. For a product you can judge in a glance, hearing from several people might be worth more.",
      "A gente repetiria a parceria se o criador pudesse voltar meses depois e mostrar como o produto se saiu. Se dá pra avaliar o produto de cara, talvez valha mais ouvir várias pessoas.",
    ),
    evidence: term(
      "This is our least certain answer. In one Facebook experiment, showing two friends’ names instead of one raised the click rate by 10.3% when two friends qualified. That gives us a reason to take the competing idea seriously. It tells us little about profit.",
      "É a resposta em que temos menos confiança. Num teste do Facebook, quando dois amigos podiam aparecer num anúncio, mostrar os dois nomes em vez de um só aumentou a taxa de cliques em 10,3%. É um bom motivo pra levar a outra hipótese a sério. Mas um clique ainda está longe de ser uma venda.",
    ),
    prediction: term(
      "For products that take time to judge, we expect a follow-up by the same creator to earn more after costs than two different creators at the same budget.",
      "Se só dá pra avaliar o produto depois de meses de uso, dois relatos do mesmo criador devem render mais lucro pra marca do que dois criadores falando uma vez cada, com o mesmo orçamento.",
    ),
    test: term(
      "Compare repeat, rotating and no-campaign groups. Count all channels, subtract fees and returns, and allow time for refunds. If repeat partnerships fail to beat either alternative, we reconsider. Pedro founded Conty, which works with creators, so he has a stake in this question.",
      "Vamos comparar três grupos. Um vê o mesmo criador duas vezes, outro vê dois criadores e o terceiro fica sem campanha. A conta inclui todos os canais, cachês e devoluções. A parceria longa precisa superar as duas alternativas. Pedro fundou a Conty, que trabalha com criadores, e tem interesse comercial nessa resposta.",
    ),
    datasets: ["names-in-ads", "creator-purchases", "advertising-frequency"],
  },
] as const;
