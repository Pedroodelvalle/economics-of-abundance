import { term } from "@/lib/locale";

export const questions = [
  {
    id: "work",
    name: term(
      "When AI takes over a task, where do the hours go?",
      "O que fazemos com o tempo que a IA libera?",
    ),
    evidence: term(
      "First we have to find the hours. In one experiment, 16 experienced developers actually took longer when they could use AI. Would an accountant checking a hundred bank statements have the same experience?",
      "Antes, precisamos achar as horas. Em um experimento, 16 programadores experientes levaram mais tempo quando podiam usar IA. Aconteceria o mesmo com uma contadora conferindo cem extratos?",
    ),
    test: term(
      "We’d track time per client at similar firms before and after adoption. If the accountant finishes sooner, does she advise more clients, take on more work or go home early?",
      "Acompanharíamos as horas por cliente em escritórios parecidos antes e depois da adoção. Se a contadora terminar mais cedo, vai orientar mais clientes, assumir outras tarefas ou ir para casa?",
    ),
    datasets: ["developer-time", "world-employment"],
  },
  {
    id: "attention",
    name: term(
      "Do more videos mean more creators get seen?",
      "Com mais vídeos, quem consegue ser visto?",
    ),
    evidence: term(
      "Netflix listed more films and shows in early 2026 than a year earlier. The top 100 still took about 19% of listed viewing hours. Several of those entries could belong to one producer.",
      "A Netflix listou mais filmes e séries no início de 2026 do que um ano antes. Os 100 mais vistos continuaram com cerca de 19% das horas listadas. Vários deles podem ser da mesma produtora.",
    ),
    test: term(
      "We’d follow the same creators over time and compare new work of the same age and format in one country. Does a good recommendation give a first-time filmmaker a way in?",
      "Acompanharíamos os mesmos criadores e compararíamos lançamentos de um mesmo país e formato, com o mesmo tempo no ar. Uma boa indicação abre espaço para uma cineasta estreante?",
    ),
    datasets: ["netflix-attention", "spotify-supply"],
  },
  {
    id: "agents",
    name: term(
      "Whose advice counts when AI shops for you?",
      "A opinião de quem pesa quando a IA compra por você?",
    ),
    evidence: term(
      "In a simulated shop, three AI models favored products with a store endorsement. In a real store we can see what happens when a bot answers questions. The customer still makes the call.",
      "Numa loja simulada, três modelos de IA favoreceram produtos indicados pela loja. Numa loja real, temos dados de um robô que responde a dúvidas. Quem decide a compra ainda é o cliente.",
    ),
    test: term(
      "We’d randomly assign people to shop on their own or through an agent. In each group, some would get a recommendation from someone they trust. Would it matter as much for toothpaste as for the shoes they’ll wear to a wedding?",
      "Sortearíamos quem compra por conta própria e quem delega a um agente. Parte de cada grupo receberia uma indicação de alguém de confiança. Ela pesaria tanto na escolha da pasta de dente quanto na do sapato para um casamento?",
    ),
    datasets: ["shopping-agents", "shopping-support"],
  },
  {
    id: "distribution",
    name: term(
      "Who keeps the savings when production gets cheaper?",
      "Quem fica com a diferença quando produzir custa menos?",
    ),
    evidence: term(
      "A shoemaker halves the cost of making a pair. The marketplace charges the same fee. It now takes a bigger share of the budget without earning an extra cent.",
      "Uma fábrica corta pela metade o custo de um par de sapatos. A comissão da plataforma fica igual. Agora ela pesa mais no orçamento sem render um centavo a mais à plataforma.",
    ),
    test: term(
      "Even revenue and profit can move in opposite directions, as they did at eBay in 2025. We’d compare similar markets where production costs fell at different rates. How much profit did the platform earn on sales it helped create?",
      "Até receita e lucro podem seguir caminhos opostos, como aconteceu no eBay em 2025. Compararíamos mercados parecidos onde os custos caíram em ritmos diferentes. Quanto a plataforma lucrou com as vendas que ajudou a criar?",
    ),
    datasets: ["ebay-distribution"],
  },
  {
    id: "trust",
    name: term(
      "Is it worth working with the same creator twice?",
      "Vale a pena voltar a trabalhar com o mesmo criador?",
    ),
    evidence: term(
      "Three in ten US adults using social media recalled buying something after seeing a creator post about it. How many of those sales would have happened anyway?",
      "Nos EUA, três em cada dez adultos que usavam redes sociais lembravam de ter comprado algo depois de ver um criador falar do produto. Quantas dessas vendas aconteceriam de qualquer jeito?",
    ),
    test: term(
      "We’d randomly assign markets to one long partnership, a run of one-off posts at the same cost or no campaign. If one-off posts reliably bring in more profit after fees and returns, we’ve put too much weight on the relationship.",
      "Sortearíamos mercados para uma parceria longa, várias publicações avulsas pelo mesmo valor ou nenhuma campanha. Se os posts avulsos derem mais lucro de forma consistente depois de taxas e devoluções, damos peso demais à relação de longo prazo.",
    ),
    datasets: ["creator-purchases", "advertising-frequency"],
  },
] as const;
