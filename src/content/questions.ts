import { term } from "@/lib/locale";

// Keep the order and IDs. Each one has its own public discussion and a test in hypotheses.md.
export const questions = [
  {
    id: "work",
    name: term("What comes after the service economy?", "O que vem depois dos serviços?"),
    answer: term(
      "For now, more services. We expect work to change within occupations first. An accountant who closes the books early is more likely to get another client than an afternoon off.",
      "Por enquanto, mais serviços. A rotina deve mudar primeiro. Se uma contadora fecha as contas do mês mais cedo, é mais provável que ganhe outro cliente pra atender do que uma tarde de folga.",
    ),
    evidence: term(
      "Across 66 firms, people offered Copilot spent about 82 fewer minutes a week in Outlook. Activity in three work apps outside usual hours fell by 15 minutes. Those figures overlap. On some coding tasks, developers actually took longer with AI.",
      "Num estudo em 66 empresas, quem ganhou acesso ao Copilot passou cerca de 82 minutos a menos por semana no Outlook. Fora do expediente, o tempo em três aplicativos caiu 15 minutos. Um mesmo minuto pode entrar nas duas contas. E há tarefas de programação em que a IA até atrasou quem estava trabalhando.",
    ),
    prediction: term(
      "In a comparable trial, we expect email time to fall by more than half an hour a week. We expect a smaller reduction, if any, in paid hours.",
      "Se outro grupo repetir o teste, esperamos uma economia média de mais de meia hora por semana no e-mail. A jornada paga deve cair menos de meia hora, se cair.",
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
      "Do bigger catalogues concentrate attention?",
      "Com mais opções, a atenção se concentra em poucos sucessos?",
    ),
    answer: term(
      "Netflix’s biggest hits held roughly steady. The top 1% gained share. Part of the explanation is easy to miss. As the catalogue grew, more titles fit inside that 1%.",
      "Na Netflix, a fatia dos 100 mais vistos quase não mudou. A do 1% mais visto cresceu. Parece estranho até você perceber que, com um catálogo maior, cabem mais títulos nesse 1%.",
    ),
    evidence: term(
      "Between the first halves of 2025 and 2026 the top 100 went from 19.00% to 19.07% of named viewing hours. The top 1% went from 24.50% to 25.23% as the group grew from 162 to 174 entries. When we counted the first 162 both times, the share fell to 24.35%.",
      "Do primeiro semestre de 2025 pro de 2026, os 100 mais vistos passaram de 19,00% pra 19,07% das horas assistidas. Já a fatia do 1% mais visto subiu de 24,50% pra 25,23%. Essa lista passou de 162 pra 174 títulos. Quando a gente conta só os 162 primeiros nos dois períodos, a fatia cai pra 24,35%.",
    ),
    prediction: term(
      "We expect the top 100 to stay below 20% of named Netflix viewing hours in the first half of 2027. We know much less about the people behind those titles.",
      "No primeiro semestre de 2027, esperamos que os 100 mais vistos ainda fiquem abaixo de 20% das horas que a Netflix atribui a títulos específicos.",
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
      "You can keep the last word on every payment while the assistant decides which sellers you’ll ever see. A shop can lose a customer before the first automatic order.",
      "Você pode aprovar cada pagamento e deixar que a IA decida quais lojas aparecem na sua tela. Uma loja pode perder o cliente antes mesmo da primeira compra automática.",
    ),
    evidence: term(
      "One finding gives us pause. Of 1,323 US adults who used AI while shopping, 56% said it influenced the store and 59% the brand or product. The survey asked about influence. Someone who took advice could still have made the whole decision.",
      "Um dado faz a gente pensar duas vezes. Nos EUA, entre 1.323 pessoas que usaram IA nas compras, 56% disseram que ela influenciou a escolha da loja e 59% a da marca ou do produto. Dá pra mudar de ideia depois de ouvir uma sugestão e ainda decidir tudo por conta própria.",
    ),
    prediction: term(
      "At the same price, more people will let AI choose the shop than the gift. We also expect more delegation on repeat orders and when a chosen item might sell out.",
      "Pelo mesmo preço, mais gente vai topar que a IA escolha a loja do que o presente. Também esperamos que a IA ganhe espaço nas compras de rotina e na hora de garantir a última unidade de um produto.",
    ),
    test: term(
      "Randomly offer to pick the seller for a given gift or the gift at a given shop, with a manual option in both groups. Keep prices, delivery and the number of choices equal. If people delegate the gift at least as often, we’ll reconsider. Test repeat orders and the risk of missing out separately.",
      "Por sorteio, um grupo pode deixar a IA escolher a loja. O outro pode deixar a IA escolher o presente. O preço, o prazo e o número de opções são iguais. Sempre dá pra comprar sem IA. Se o segundo grupo recorrer à IA tanto quanto o primeiro ou mais, vamos rever a aposta. As compras de rotina e a pressa entram em testes separados.",
    ),
    datasets: ["shopping-influence", "shopping-permission", "last-item"],
  },
  {
    id: "distribution",
    name: term(
      "When costs fall, who keeps the difference?",
      "Se produzir custa menos, quem fica com a diferença?",
    ),
    answer: term(
      "Buyers stand to gain when switching is easy. To see how much an ad is worth to a shop, compare what the shop earns with the ad to what it would earn through its best alternative.",
      "Se é fácil trocar de fornecedor, o cliente tem mais chance de pagar menos. Pra saber quanto a loja pode pagar por um anúncio, a gente compara o lucro que ele traz, antes de cobrar pelo espaço, com o que a loja ganharia pela melhor alternativa.",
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
    name: term("What would overturn our thesis?", "O que faria a gente rever a tese?"),
    answer: term(
      "If customers get easier to reach as production gets cheaper, intermediaries could earn less. We’d reconsider if both total profit and profit per extra sale fell persistently where supply grew fastest, compared with similar markets.",
      "E se conquistar clientes ficar tão fácil quanto produzir? Vamos comparar mercados parecidos. Se, por vários anos, o lucro dos intermediários cair mais justamente onde a oferta mais cresceu, a gente vai ter que rever a aposta. Isso vale pro lucro total e pro lucro por venda extra.",
    ),
    evidence: term(
      "Start with a smaller bet. Is it worth working with the same creator twice? There’s a case for hearing from different people. In a Facebook experiment, when two friends qualified, showing both names instead of one raised the click rate by 10.3%. That tells us little about profit.",
      "Dá pra começar com uma aposta menor. Vale repetir uma parceria com o mesmo criador? Talvez duas pessoas diferentes convençam mais. Num teste do Facebook, quando dois amigos podiam aparecer num anúncio, mostrar os dois nomes em vez de um só aumentou a taxa de cliques em 10,3%. Mas um clique ainda está longe de ser uma venda.",
    ),
    prediction: term(
      "For products that take time to judge, we expect a follow-up by the same creator to earn more after costs than two different creators at the same budget.",
      "Se o produto leva meses pra mostrar se vale a pena, a gente aposta em ouvir o mesmo criador duas vezes. Com o mesmo orçamento, o segundo relato dele deve trazer mais lucro do que uma indicação de outra pessoa.",
    ),
    test: term(
      "Compare repeat, rotating and no-campaign groups. Count all channels, subtract fees and returns, and allow time for refunds. If repeat partnerships fail to beat either alternative, we reconsider. Pedro founded Conty, which works with creators, so he has a stake in this question.",
      "Vamos comparar três grupos. Um vê o mesmo criador duas vezes, outro vê dois criadores e o terceiro fica sem campanha. Vamos somar o resultado de todos os canais e descontar cachês e devoluções. Repetir a parceria precisa render mais do que as outras duas opções. Pedro fundou a Conty, que trabalha com criadores, e tem interesse comercial nessa resposta.",
    ),
    datasets: ["names-in-ads", "creator-purchases", "advertising-frequency"],
  },
] as const;
