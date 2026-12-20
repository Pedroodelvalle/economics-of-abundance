# Quem decide o que a gente compra?

The Economics of Abundance · Nota de pesquisa · v0.2 · 20 de dezembro de 2026

[English](choice.md) · [Fontes e métodos](README.md) · [Proposta de teste](protocol.md)

<!-- reading -->

Imagine que você e seu irmão passaram um verão inteiro ouvindo o mesmo disco. Anos depois, no aniversário dele, você resolve dar uma cópia de presente.

Talvez você deixe uma IA encontrar uma cópia bem conservada, conferir a reputação do vendedor e fechar a compra. Quem sabe até escolher a edição. Mas teria perguntado a ela o que dar de presente?

Na nota fiscal, a diferença não aparece.

![Um rapaz ouve o disco que uma amiga escolheu para ele.](../../src/assets/records.webp)

## Até onde você iria?

Em setembro de 2026, a Morning Consult ouviu 2.252 adultos nos Estados Unidos. Queria saber quais etapas de uma compra eles se sentiriam à vontade em delegar à IA. A CCIA, uma associação de empresas de tecnologia, encomendou a pesquisa.

[Nos EUA, 56% se sentiriam à vontade com pesquisa e indicação, 48% com o carrinho montado, 46% com pedidos aprovados um a um e 39% com pedidos dentro de regras prévias.](../ccia/README.md)

Até na última opção alguém define as regras. Em outra pergunta, 13% escolheram a resposta que descrevia uma compra automática já feita dentro de limites prévios. Só dava para escolher uma resposta. Não temos os registros das compras para conferir esses relatos.

No Brasil, [a PYMNTS perguntou a 2.273 consumidores](https://www.pymnts.com/wp-content/uploads/2026/08/PYMNTS-Intelligence-Global-Digital-Shopping-Index-Brazil-Edition-August-2026.pdf#page=18) até quanto deixariam um agente gastar sem supervisão. Em março de 2026, 32% responderam “nunca”. A Visa Acceptance Solutions apoiou o estudo. Como a pergunta brasileira trata de um teto de gastos, os dois levantamentos não permitem dizer qual país está mais disposto a delegar.

No [Project Deal](https://www.anthropic.com/features/project-deal), 69 funcionários da Anthropic se ofereceram para comprar e vender objetos pessoais com a ajuda de agentes. Cada um explicou o que queria e quanto pagaria. Os agentes negociaram sem pedir aprovação a cada oferta. As compras e vendas alteravam o saldo de um vale-presente. A experiência mostra que dá para delegar uma negociação. Quantas pessoas topariam fazer isso com o próprio dinheiro?

## A IA escolheria o mesmo que você?

Em um [estudo de Tianyi Peng e colegas](https://arxiv.org/pdf/2509.19088v5#page=119), 501 pessoas escolheram uma impressora, um celular e uma televisão em um questionário. Com as respostas que cada pessoa havia dado em pesquisas anteriores, o GPT-4.1 tentou prever suas escolhas.

Testamos um palpite mais simples. Se deixarmos sua resposta de fora, qual foi o produto mais escolhido pelas outras pessoas que viram as mesmas opções?

[Coincidências com a escolha da pessoa. Duas opções, modelo 57,88%, escolha popular 55,69%. Três opções com uma alternativa inferior, 58,68% e 62,87%. Três com uma opção intermediária, 54,89% e 58,08%.](../twins/README.md)

Com duas opções, o modelo acertou mais vezes. Nas duas situações com três opções, foi melhor apostar no produto mais popular. Nosso palpite tinha a vantagem de conhecer as respostas dos demais. Uma loja que lança um produto talvez ainda não tenha esse histórico.

O estudo é preliminar. Ninguém pagou pelos produtos. E uma IA que imita você à perfeição pode até repetir aquele hábito caro que você queria abandonar.

Há um teste mais difícil. **Quem consegue fazer o assistente mudar de ideia?**

Em um [experimento com leitores nos EUA](../salvi/README.md), os pesquisadores sortearam livros para promover. Dois grupos usaram o mesmo tipo de chat. No primeiro, os livros promovidos apareciam em destaque. No segundo, a IA também tentava convencer o leitor a escolhê-los. Na média dos modelos, a parcela que escolheu um desses títulos passou de 26,8% para 61,2%.

[Efeito da persuasão sobre a escolha de um livro promovido e sobre a decisão de ficar com o livro escolhido em vez de receber um dólar.](../salvi/README.md)

Ficou em aberto se a persuasão também aumentou a disposição de abrir mão de um dólar pelo livro. No fim, os pesquisadores pagaram os bônus em dinheiro. O trabalho é preliminar e os leitores não gastaram dinheiro próprio.

Você pode ser a pessoa que clica em “comprar” mesmo quando outra pessoa já tomou a decisão mais importante.

## Por que importa quem escolheu?

[Adam Smith](https://www.adamsmithworks.org/documents/tms-reading-guide-part-iii-section-i) fazia uma distinção entre receber elogios e sentir que os merecemos. [Thorstein Veblen](https://www.gutenberg.org/files/833/833-h/833-h.htm) se perguntou como os bens que exibimos afetam nossa posição social. Há ainda um motivo mais simples. [Queremos fazer parte de um grupo](https://doi.org/10.1037/0033-2909.117.3.497).

Na [pesquisa do Pew de 2021](../ties/README.md), a família foi a fonte de sentido na vida mais citada em 13 de 17 economias. Na Itália, empatou com o trabalho em 43% nos dados publicados. As respostas mostram o que vinha à cabeça das pessoas durante a pandemia. Seria um salto grande dizer o que todas as próximas gerações vão querer.

[Um banco na Indonésia](../status/README.md) ofereceu os mesmos benefícios extras pelo mesmo preço. Entre os clientes que atenderam à ligação, 13,7% aceitaram a oferta com o cartão Gold e 22,0% aceitaram uma das duas ofertas com o Platinum. Dizer que a pessoa tinha sido escolhida por mérito não teve efeito adicional claro.

A influência dos outros pode até acelerar o uso de IA. Em [dois experimentos com pais de adolescentes](../peer-ai/README.md), os pais deram mais valor a três meses de acesso à IA para os filhos quando imaginavam que mais jovens da mesma idade a usavam. O receio de que o filho fique para trás é uma explicação possível.

Na pesquisa americana sobre compras, 48% disseram confiar nas sugestões de produto da IA tanto quanto ou mais do que nas de amigos e familiares. O que acontece quando é um amigo que vai receber o presente?

Em cinco estudos no Reino Unido, a disposição média de pedir sugestões de presente à IA foi menor para alguém próximo. A diferença variou e alguns testes estatísticos foram inconclusivos.

[Disposição média para pedir sugestões à IA, de 1 a 10, em cinco situações imaginadas.](../gifts/README.md)

Agora imagine um bilhete dentro da capa do disco. Faz diferença saber quem escreveu?

Em um [experimento com 455 pessoas](../heard/README.md), cada participante descreveu uma situação difícil e recebeu uma resposta. Os pesquisadores variaram quem escrevia e a quem atribuíam o texto. As pessoas se sentiram menos ouvidas quando leram que a resposta vinha da IA, mesmo que uma pessoa a tivesse escrito. Já entre quem recebeu a informação correta sobre a autoria, a diferença entre a resposta de um desconhecido e a do chatbot foi inconclusiva. O estudo mediu a reação a uma única mensagem.

Uma IA que se lembra do gosto do seu irmão pode ajudar você a acertar no presente. Se parte do presente é o tempo que você passou pensando nele, o mesmo atalho pode diminuir o valor do gesto.

## Vamos continuar no comando do consumo?

Em 2024, o consumo final das [famílias e das instituições sem fins lucrativos a serviço delas](../consumption/README.md) equivaleu a 56,6% do PIB mundial. As contas nacionais registram a quem se atribui a despesa. Não dizem quem escolheu o disco, definiu o orçamento ou decidiu quais lojas valia a pena visitar.

Um pequeno sebo pode conquistar o primeiro cliente no exterior porque uma IA encontrou ali a última cópia disponível. Se o assistente só buscar em lojas que podem pagar para aparecer, o mesmo sebo fica invisível. Seu motivo para comprar o disco continua o mesmo. O poder de decidir quais lojas sobrevivem pode mudar de mãos.

## E se perdermos o controle?

**A última palavra continua nossa.** Definimos o que queremos e delegamos as compras de rotina. Podemos interromper um pedido, mudar as regras ou levar o histórico para outro serviço. Um assistente que negocie do nosso lado pode dar mais força a um pequeno comprador.

**A fronteira muda.** Uma ferramenta pode se tornar parte da maneira como alguém age. Em um [estudo clínico](https://doi.org/10.1056/NEJMoa2314132), uma prótese de fala ajudou uma pessoa com esclerose lateral amiotrófica a se comunicar. Uma integração mais profunda deixa uma questão em aberto. Quando a pessoa e a empresa que fornece a tecnologia discordam, qual instrução prevalece?

**Sobrevivemos com menos poder de decisão.** Poucas instituições podem controlar o acesso a bens, pagamentos ou informação. Ainda podemos querer amor, respeito e amizade e ter pouca liberdade para agir de acordo com esses desejos. A [perda gradual de influência](https://arxiv.org/abs/2501.16946) é um dos caminhos propostos. Alguns podem ganhar poder enquanto outros o perdem.

**A humanidade é extinta.** Não restariam compradores humanos. Máquinas talvez continuassem a alocar recursos. Nossa tese sobre a disputa pela atenção humana deixaria de explicar essa atividade.

São possibilidades. Uma interface integrada ao corpo poderia existir tanto numa sociedade livre quanto numa sociedade sob forte controle.

## Qual é o risco?

Em 2022, um torneio de previsões perguntou qual era a chance de a IA causar a extinção humana ou reduzir a população mundial a menos de 5 mil pessoas até o fim de 2100. A mediana foi de 0,375% entre 88 participantes classificados como superprevisores e de 3% entre 29 especialistas em IA. Mesmo neste último grupo, a metade central das estimativas foi de 0,24% a 12%.

[Quanto as previsões variaram para o mesmo evento.](../xpt/README.md)

Uma [pesquisa de 2023 com autores de trabalhos sobre IA](../grace/README.md) fez outra pergunta. Ela juntava extinção e perda de poder humano igualmente grave e permanente. A mediana foi de 5% quando a causa citada era o avanço da IA e de 10% quando a pergunta especificava a incapacidade de controlá-la. Nenhuma das duas versões fixava prazo. No terceiro grupo, a pergunta tratava dos avanços nos 100 anos seguintes. A mediana foi de 5%.

E a extinção em sentido estrito? Em [duas pesquisas nos EUA](../extinction/README.md), a pergunta era sobre o desaparecimento definitivo da humanidade nos 100 anos seguintes, **por qualquer causa**. Em cada amostra, a mediana foi de 5%.

Esses números descrevem o que os participantes acreditavam. Não dá para combiná-los numa previsão. Mesmo se soubéssemos a chance exata de sobreviver, ainda restaria a pergunta sobre quanta liberdade de escolha conservaríamos.

## Como queremos testar a ideia

Dar o mesmo orçamento para uma compra de rotina e um presente. Sortear quem escolhe por conta própria e quem usa um assistente. Variar se há uma indicação de alguém de confiança. Conferir o que cada pessoa queria antes da compra, o que manteve, do que se arrependeu e se o assistente parou quando ela pediu.

Se as pessoas delegarem as duas escolhas de bom grado, voltarem a fazer isso e derem o mesmo valor ao presente, vamos ter que rever quanto uma relação pessoal protege quem vende.

Talvez a parte que você queira guardar para si seja a hora de dizer ao seu irmão *“ouvi isso e lembrei de você”.*
