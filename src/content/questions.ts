import { term } from "@/lib/locale";

export const questions = [
  {
    id: "work",
    name: term(
      "When AI takes over a task, where do the hours go?",
      "O que fazemos com o tempo que a IA libera?",
    ),
    test: term(
      "Say an accountant saves three hours a week reconciling bank statements. Does she spend them advising clients, take on more work or finish early?",
      "Imagine que uma contadora economize três horas por semana conferindo extratos. Ela usa esse tempo para orientar os clientes, atender mais gente ou sair mais cedo?",
    ),
    challenge: term(
      "We’d compare time per client at similar firms before and after they started using AI. If the difference comes down to the kinds of clients they serve, we’ve given AI too much credit.",
      "Uma forma de descobrir é comparar as horas por cliente em escritórios parecidos, antes e depois de adotarem IA. Se o perfil dos clientes explicar a diferença, demos crédito demais à tecnologia.",
    ),
    dataset: "us-employment",
  },
  {
    id: "attention",
    name: term(
      "Do more videos mean more creators get seen?",
      "Com mais vídeos, quem consegue ser visto?",
    ),
    test: term(
      "As the catalogue grows, does the top 1% of videos take a bigger share of our time? We’d compare videos of the same age and format in the same country and follow the same 100 leading creators over time.",
      "Quando o catálogo cresce, o 1% de vídeos mais vistos fica com uma fatia maior do nosso tempo? Compararíamos vídeos do mesmo formato e país, com o mesmo tempo no ar. Também acompanharíamos um grupo fixo de 100 grandes criadores.",
    ),
    challenge: term(
      "A good recommendation might give a filmmaker with a tiny audience a better chance of finding the people who love her work.",
      "Uma boa recomendação pode ajudar uma cineasta que pouca gente conhece a encontrar seu público.",
    ),
    dataset: "youtube-attention",
  },
  {
    id: "agents",
    name: term(
      "Whose advice counts when AI shops for you?",
      "A opinião de quem pesa quando a IA compra por você?",
    ),
    test: term(
      "Would you let an AI pick your toothpaste? What about the shoes you’ll wear to a wedding?",
      "Você deixaria uma IA escolher sua pasta de dente? E o sapato que vai usar num casamento?",
    ),
    challenge: term(
      "We’d randomly assign people to shop on their own or through an AI agent. In both groups, we’d give a random sample a recommendation from someone they trust. Would it change what they buy, return or buy again?",
      "Um grupo compraria por conta própria e outro usaria um agente de IA. Um sorteio definiria os grupos e quem, em cada um, receberia uma indicação de alguém de confiança. Isso mudaria o que as pessoas compram, devolvem ou voltam a comprar?",
    ),
  },
  {
    id: "distribution",
    name: term(
      "Who keeps the savings when production gets cheaper?",
      "Quem fica com a diferença quando produzir custa menos?",
    ),
    test: term(
      "A shoemaker cuts the cost of making a pair of shoes in half. The marketplace charges the same fee. That fee now accounts for a bigger share of the cost, yet the marketplace gets exactly the same amount per pair.",
      "Uma fábrica reduz pela metade o custo de fazer um par de sapatos. A comissão da plataforma continua igual. Agora ela pesa mais no orçamento da fábrica, mesmo sem a plataforma ganhar um centavo a mais por par.",
    ),
    challenge: term(
      "We’d compare similar markets where costs fell at different rates. What happened to the platform’s total profit and its profit on each sale that wouldn’t have happened without it?",
      "Em mercados parecidos onde os custos caíram em ritmos diferentes, o que aconteceu com o lucro total da plataforma? E com o lucro por venda que só aconteceu por causa dela?",
    ),
  },
  {
    id: "trust",
    name: term(
      "Is it worth working with the same creator twice?",
      "Vale a pena voltar a trabalhar com o mesmo criador?",
    ),
    test: term(
      "Imagine spending the same budget on one long partnership or a series of one-off posts. We’d try each approach in randomly selected markets and leave a third group without a campaign.",
      "Imagine gastar o mesmo valor numa parceria longa ou em várias publicações avulsas. Sortearíamos os mercados para cada estratégia e deixaríamos um terceiro grupo sem campanha.",
    ),
    challenge: term(
      "If one-off posts consistently bring in more profit after fees and returns, we may have overestimated the value of a lasting relationship. If neither approach beats the third group, we may be paying for sales we’d have made anyway.",
      "Se os posts avulsos derem mais lucro de forma consistente, já descontadas as taxas e devoluções, talvez estejamos dando valor demais à relação de longo prazo. Se nenhum grupo superar o que ficou sem campanha, talvez estejamos pagando por vendas que já aconteceriam.",
    ),
  },
] as const;
