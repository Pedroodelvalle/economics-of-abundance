import { term } from "@/lib/locale";

export const modes = [
  {
    title: term("An observation", "Uma observação"),
    text: term(
      "What changed in your line of work before it showed up in the numbers?",
      "O que mudou no seu trabalho antes de aparecer nas estatísticas?",
    ),
    action: term("Share an observation", "Compartilhar uma observação"),
    prompt: term(
      "What I noticed\n\nA public example, paper or source\n\nHow it changes the conclusion",
      "O que observei\n\nUm exemplo, artigo ou fonte pública\n\nComo isso muda a conclusão",
    ),
  },
  {
    title: term("A dataset", "Uma base de dados"),
    text: term(
      "What did it cost to make a product five years ago? What does it cost today?",
      "Quanto custava fazer um produto cinco anos atrás? E quanto custa hoje?",
    ),
    action: term("Contribute data", "Contribuir com dados"),
    prompt: term(
      "Indicator or figure\n\nShareable public data link\n\nSample, geography, dates and units\n\nCalculations and limitations",
      "Indicador ou gráfico\n\nLink público para os dados\n\nAmostra, local, datas e unidades\n\nCálculos e limitações",
    ),
  },
  {
    title: term("An experiment", "Um experimento"),
    text: term(
      "Pick a question you’d like to settle. What would you measure first?",
      "Escolha uma pergunta que você gostaria de responder. O que você mediria primeiro?",
    ),
    action: term("Propose a study", "Propor um estudo"),
    prompt: term(
      "Research question\n\nProposed approach or replication\n\nWhat I can contribute\n\nWhat I would need to proceed",
      "Pergunta de pesquisa\n\nMétodo ou reprodução proposta\n\nComo posso contribuir\n\nO que preciso para avançar",
    ),
  },
  {
    title: term("A counterexample", "Um contraexemplo"),
    text: term(
      "Have you seen a business where it got cheaper to make the product and to win the customer?",
      "Você conhece algum negócio em que ficou mais barato tanto produzir quanto conquistar um cliente?",
    ),
    action: term("Challenge a hypothesis", "Contestar uma hipótese"),
    prompt: term(
      "Claim I disagree with\n\nCounterexample and public evidence\n\nAlternative explanation\n\nWhat would distinguish the two hypotheses",
      "Afirmação de que discordo\n\nContraexemplo e evidência pública\n\nExplicação alternativa\n\nComo distinguir as hipóteses",
    ),
  },
] as const;

export const principles = [
  {
    name: term("Follow the evidence.", "Seguir as evidências."),
    description: term(
      "When we change our minds, we’ll say what convinced us.",
      "Quando mudarmos de ideia, vamos contar o que nos convenceu.",
    ),
  },
  {
    name: term("Write plainly.", "Escrever com clareza."),
    description: term(
      "Someone who works in the industry we’re studying should be able to read the paper and tell us where we went wrong.",
      "Quem trabalha no setor que estamos estudando deve conseguir ler o artigo e apontar onde erramos.",
    ),
  },
  {
    name: term("Work in public.", "Trabalhar em público."),
    description: term(
      "Wherever possible, we publish the sources, assumptions and calculations you need to check our work.",
      "Sempre que possível, publicamos as fontes, as premissas e os cálculos para que você possa conferir o resultado.",
    ),
  },
  {
    name: term("Welcome disagreement.", "Ouvir quem discorda."),
    description: term(
      "One good counterexample could save us years of work.",
      "Um bom contraexemplo pode nos poupar anos de trabalho.",
    ),
  },
  {
    name: term("Disclose conflicts of interest.", "Declarar conflitos de interesse."),
    description: term(
      "We disclose commercial interests, affiliations and funding that could influence the research.",
      "Declaramos interesses comerciais, vínculos e fontes de financiamento que possam influenciar a pesquisa.",
    ),
  },
];

export const letter = [
  term(
    "I started publishing online when I was twelve.",
    "Comecei a publicar na internet aos doze anos.",
  ),
  term(
    "Since then, I’ve spent half my life making things I hoped someone would watch, use or buy.",
    "De lá pra cá, passei metade da minha vida criando coisas que eu esperava que alguém quisesse ver, usar ou comprar.",
  ),
  term(
    "In 2026, while building Conty, I kept coming back to a question.",
    "Em 2026, enquanto construía a Conty, eu voltava sempre à mesma pergunta.",
  ),
  term(
    "If AI makes it easier than ever to start a company, what becomes the hardest part of building one?",
    "Se a IA torna tão fácil abrir uma empresa, qual passa a ser a parte mais difícil de fazê-la dar certo?",
  ),
  term(
    "I love the idea that two people nobody’s heard of could take on a company with a thousand engineers.",
    "Gosto de imaginar duas pessoas que ninguém conhece competindo com uma empresa de mil engenheiros.",
  ),
  term(
    "Suppose they build a better product. To reach their first customer, they have to go through a platform their competitor owns. How much of the value they create do they get to keep?",
    "Digamos que elas façam um produto melhor. Para chegar ao primeiro cliente, precisam passar por uma plataforma da própria concorrente. Quanto do valor que criaram fica com elas?",
  ),
  term("I’d still bet on those two.", "Mesmo assim, eu apostaria na dupla."),
  term(
    "I started reading about earlier waves of automation to make better decisions at Conty. Somewhere along the way I realized I’d still want to know the answer even if I were working on something else.",
    "Comecei a estudar as outras ondas de automação para tomar decisões melhores na Conty. A certa altura, percebi que ia querer saber a resposta mesmo que estivesse trabalhando em outra coisa.",
  ),
  term(
    "I plan to spend the next twenty years on this question. I’m keeping the work public so that, years from now, you’ll be able to see exactly where I was wrong and what changed my mind.",
    "Quero dedicar os próximos vinte anos a essa pergunta. Decidi fazer a pesquisa em público para que, daqui a muitos anos, você possa ver exatamente onde errei e o que me fez mudar de ideia.",
  ),
  term(
    "If you’re one of those two people, I’d especially like to hear from you.",
    "Se você é uma daquelas duas pessoas, quero muito ouvir a sua história.",
  ),
];
