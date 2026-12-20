import { term } from "@/lib/locale";

export const modes = [
  {
    title: term("An observation", "Uma história"),
    text: term(
      "What changed in your line of work before it showed up in the numbers?",
      "O que você já percebeu no trabalho e ainda não apareceu nos números?",
    ),
    action: term("Share an observation", "Contar o que mudou"),
    prompt: term(
      "What I noticed\n\nA public example, paper or source\n\nHow it changes the conclusion",
      "O que mudou no meu trabalho\n\nUm exemplo ou um link público\n\nPor que isso pode mudar a resposta",
    ),
  },
  {
    title: term("A dataset", "Uma base de dados"),
    text: term(
      "What did it cost to make a product five years ago? What does it cost today?",
      "Quanto custava fazer o mesmo produto cinco anos atrás? E hoje?",
    ),
    action: term("Contribute data", "Compartilhar dados"),
    prompt: term(
      "Indicator or figure\n\nShareable public data link\n\nSample, geography, dates and units\n\nCalculations and limitations",
      "O que esses dados mostram\n\nLink para a fonte pública\n\nQuem entrou na pesquisa, onde, quando e em que unidade\n\nComo fiz as contas e o que ficou de fora",
    ),
  },
  {
    title: term("An experiment", "Um experimento"),
    text: term(
      "Pick a question you’d like to settle. What would you measure first?",
      "Qual dessas perguntas você gostaria de responder? Por onde começaria?",
    ),
    action: term("Propose a study", "Propor um estudo"),
    prompt: term(
      "Research question\n\nProposed approach or replication\n\nWhat I can contribute\n\nWhat I would need to proceed",
      "O que quero descobrir\n\nComo testar a ideia ou repetir um estudo\n\nO que posso fazer\n\nOnde preciso de ajuda",
    ),
  },
  {
    title: term("A counterexample", "Uma ideia diferente"),
    text: term(
      "Have you seen a business where it got cheaper to make the product and to win the customer?",
      "Você conhece uma empresa que conseguiu gastar menos tanto pra produzir quanto pra conquistar clientes?",
    ),
    action: term("Challenge a hypothesis", "Mostrar onde podemos estar errados"),
    prompt: term(
      "Claim I disagree with\n\nCounterexample and public evidence\n\nAlternative explanation\n\nWhat would distinguish the two hypotheses",
      "De que ponto eu discordo\n\nUm caso que mostra o contrário e uma fonte pública\n\nMinha explicação\n\nComo descobrir qual das duas faz mais sentido",
    ),
  },
] as const;

export const principles = [
  {
    name: term("Follow the evidence.", "Mudar de ideia."),
    description: term(
      "When we change our minds, we’ll say what convinced us.",
      "Se os dados nos fizerem mudar de opinião, vamos contar o que nos convenceu.",
    ),
  },
  {
    name: term("Write plainly.", "Escrever de um jeito simples."),
    description: term(
      "Someone who works in the industry we’re studying should be able to read the paper and tell us where we went wrong.",
      "Quem vive o problema no dia a dia precisa conseguir ler o texto e dizer onde a gente errou.",
    ),
  },
  {
    name: term("Work in public.", "Mostrar as contas."),
    description: term(
      "Wherever possible, we publish the sources, assumptions and calculations you need to check our work.",
      "Sempre que der, vamos publicar as fontes, explicar o que assumimos e mostrar como chegamos aos números.",
    ),
  },
  {
    name: term("Welcome disagreement.", "Ouvir quem discorda."),
    description: term(
      "One good counterexample could save us years of work.",
      "Um bom exemplo de que estamos errados pode nos poupar anos de trabalho.",
    ),
  },
  {
    name: term("Disclose conflicts of interest.", "Deixar claros os nossos interesses."),
    description: term(
      "We disclose commercial interests, affiliations and funding that could influence the research.",
      "Vamos contar quem financia o trabalho e que interesses comerciais ou vínculos podem influenciar nossas conclusões.",
    ),
  },
];

export const letter = [
  term(
    "I started publishing online when I was twelve.",
    "Comecei a criar conteúdo na internet aos doze anos.",
  ),
  term(
    "Since then, I’ve spent half my life making things I hoped someone would watch, use or buy.",
    "De lá pra cá, passei metade da minha vida tentando fazer coisas que alguém quisesse assistir, usar ou comprar.",
  ),
  term(
    "In 2026, while building Conty, I kept coming back to a question.",
    "Em 2026, enquanto tocava a Conty, uma pergunta não me saía da cabeça.",
  ),
  term(
    "If AI makes it easier than ever to start a company, what becomes the hardest part of building one?",
    "Se a IA deixa tão fácil abrir uma empresa, o que vai ser mais difícil na hora de fazer essa empresa dar certo?",
  ),
  term(
    "I love the idea that two people nobody’s heard of could take on a company with a thousand engineers.",
    "Adoro a ideia de duas pessoas que ninguém conhece poderem competir com uma empresa de mil engenheiros.",
  ),
  term(
    "Suppose they build a better product. To reach their first customer, they have to go through a platform their competitor owns. How much of the value they create do they get to keep?",
    "Agora imagina que as duas façam um produto melhor. Só que, pra chegar ao primeiro cliente, elas precisam passar por uma plataforma que é da própria concorrente. Quanto do que elas criaram fica com elas?",
  ),
  term("I’d still bet on those two.", "Eu ainda apostaria nas duas."),
  term(
    "I started reading about earlier waves of automation to make better decisions at Conty. Somewhere along the way I realized I’d still want to know the answer even if I were working on something else.",
    "Comecei a ler sobre o que aconteceu em outras épocas, quando as máquinas passaram a fazer parte do nosso trabalho. Queria tomar decisões melhores na Conty. No meio do caminho, percebi que ia querer saber a resposta mesmo se estivesse fazendo outra coisa da vida.",
  ),
  term(
    "I plan to spend the next twenty years on this question. I’m keeping the work public so that, years from now, you’ll be able to see exactly where I was wrong and what changed my mind.",
    "Quero passar os próximos vinte anos tentando responder a essa pergunta. Decidi fazer isso em público pra que, daqui a alguns anos, você possa voltar aqui e ver onde eu errei e o que me fez mudar de ideia.",
  ),
  term(
    "If you’re one of those two people, I’d especially like to hear from you.",
    "Se você é uma daquelas duas pessoas, eu adoraria conhecer a sua história.",
  ),
];
