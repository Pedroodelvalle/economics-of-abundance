# A economia da abundância

### Inteligência artificial, custos de produção e o valor da distribuição

Pedro Del Valle · Dezembro de 2026 · Versão preliminar 0.2

[English](essay.md) · [Hipóteses e testes](hypotheses.md) · [Referências](references.md)

## Resumo

Este ensaio investiga quem captura o valor econômico criado pela queda no custo de produzir bens e serviços com inteligência artificial. Examino três recursos que podem continuar escassos. São eles a capacidade computacional, os direitos sobre descobertas validadas e o acesso à demanda. A hipótese central é que, em mercados onde a oferta cresce mais rápido que a capacidade de avaliar alternativas, os intermediários que influenciam a escolha do consumidor podem ganhar poder de negociação. Apresento as condições em que essa hipótese falharia e proponho formas de testá-la.

**Palavras-chave** · inteligência artificial, atenção, distribuição, mudança tecnológica, escolha do consumidor

## 1. O problema das mil empresas

Uma empresa que vende software de contabilidade pode passar a entregar o fechamento do mês. Essa mudança permite cobrar por uma parte maior do trabalho que o cliente precisa realizar. É a oportunidade descrita por Julien Bek em [Services: The New Software](references.md#production).

O que acontece quando outras mil empresas conseguem fazer a mesma coisa?

Se o serviço for comparável e trocar de fornecedor for fácil, a concorrência pode transferir boa parte da economia para o cliente por meio de preços menores. Mas o cliente ainda precisa descobrir quais empresas existem, avaliar a qualidade do serviço e decidir a quem confiar seus dados.

A questão é saber em que condições reduzir o custo de executar o trabalho aumenta o valor de influenciar essa escolha.

## 2. O que vem depois dos serviços?

As [séries de emprego por setor](references.md#employment) mostram como a participação da agricultura no trabalho mundial diminuiu enquanto os serviços ganharam espaço. A divisão entre agricultura, indústria e serviços descreve onde as pessoas trabalham. Ela diz pouco sobre quais tarefas realizam ou quem fica com os ganhos de produtividade.

Um escritório pode automatizar a conciliação bancária e dedicar mais horas ao aconselhamento de clientes. Continua classificado como prestador de serviços. Para observar a mudança, precisamos medir as horas dedicadas a cada tarefa por cliente e acompanhar o que acontece com preços e margens.

## 3. Três fontes potenciais de valor

### 3.1. Infraestrutura computacional

Quanto mais barato fica executar uma tarefa, mais aplicações podem se tornar economicamente viáveis. O consumo total de energia cresce quando o aumento no número de tarefas supera a redução do consumo por tarefa. Para comparar períodos, é preciso manter a qualidade da tarefa constante.

A [Agência Internacional de Energia](references.md#production) estima que o consumo de eletricidade dos centros de dados dedicados à IA cresceu 50% em 2025. Esse dado é compatível com a expansão do uso. Isoladamente, ele não identifica quanto desse crescimento se deve à maior eficiência.

As mil empresas de contabilidade podem concorrer entre si e ainda comprar capacidade dos mesmos fornecedores. O poder de negociação desses fornecedores depende do tempo e do custo necessários para ampliar a capacidade ou substituí-la.

### 3.2. Descoberta e validação

Em matemática, muitas soluções podem ser verificadas passo a passo. Isso permite explorar vários caminhos e descartar tentativas que falham. Em uma [avaliação interna da OpenAI](references.md#discovery), a pontuação do mesmo modelo em problemas selecionados passou de 67,3% para 78,5% quando o modo persistente permitiu até 24 horas por problema.

Na pesquisa de medicamentos, propor uma molécula e demonstrar que ela funciona em pacientes exigem recursos diferentes. Se o número de candidatas crescer mais rápido que a capacidade de testá-las, o acesso a laboratórios, dados e ensaios pode se tornar mais valioso.

A parcela do retorno que cabe ao descobridor depende também da proteção da descoberta, das alternativas disponíveis e de quem consegue produzir e distribuir a solução.

### 3.3. Atenção, confiança e acesso à demanda

Uma pessoa pode delegar a busca por uma música. Ainda precisa dedicar tempo a ouvi-la. Segundo as [estimativas apresentadas no ensaio original](references.md#attention), o consumo mensal de conteúdo por usuário do Spotify ficou próximo de 25 horas em 2019 e em 2025, apesar da expansão do catálogo.

A Omdia estima que 1% dos vídeos do YouTube concentravam 91% do tempo assistido em dezembro de 2025. Esse retrato mostra concentração. Para saber se ela aumentou, precisamos comparar períodos com as mesmas regras de medição.

Há outra questão. Uma recomendação pode mudar o que uma pessoa deseja, além de ajudá-la a encontrar algo que já procurava. Os [experimentos sobre influência social e publicidade](references.md#choice) ajudam a separar esses mecanismos. Uma venda registrada por um canal pode ter acontecido mesmo sem ele.

## 4. Quem captura o ganho?

Considere dois custos por venda adicional. A produção custa P e a aquisição do cliente custa D. A participação da aquisição na soma desses dois custos é dada por

$$
S = \\frac{D}{P+D}
$$

| Cenário ilustrativo | Produção | Aquisição | Participação da aquisição |
| --- | ---: | ---: | ---: |
| Inicial | 80 | 20 | 20% |
| Após a redução no custo de produção | 20 | 20 | 50% |
| Se a aquisição também ficar mais barata | 20 | 10 | 33,3% |

No terceiro cenário, o gasto por aquisição cai pela metade e sua participação ainda aumenta. A empresa responsável pela distribuição pode receber menos por venda mesmo quando a distribuição pesa mais no orçamento.

Para testar a tese, precisamos observar quanto o intermediário recebe por venda adicional, quanto gasta para gerá-la e quantas vendas deixariam de ocorrer na sua ausência. Também precisamos distinguir lucro por venda de lucro total.

## 5. Quando a hipótese pode falhar

Agentes de compra podem comparar milhares de propostas, verificar reputações e trocar de fornecedor a baixo custo. Se o cliente puder mudar de agente com facilidade, a concorrência pode devolver a ele boa parte da economia. Se poucos agentes controlarem as recomendações, o poder de negociação pode migrar para essas plataformas.

O [plano de pesquisa](hypotheses.md) propõe comparar mercados e testar recomendações com grupos de controle. Um resultado contrário à tese seria uma queda persistente tanto da margem por venda adicional quanto do lucro total dos intermediários nos mercados em que a oferta mais cresceu, em relação a mercados comparáveis.

## 6. Conclusão

Voltando às mil empresas de contabilidade, minha aposta é investigar quem consegue trazer clientes para todas elas. A pergunta decisiva é quantos desses clientes jamais teriam contratado o serviço sem aquela intervenção. A resposta determina quanto valor a distribuição criou. A capacidade de negociar uma parte desse valor determina se a oportunidade é economicamente atraente.

---

Ensaio conceitual sem revisão por pares. Os exemplos motivam hipóteses. O projeto ainda não realizou os testes propostos. [Declaração de interesses](README.md#author-disclosure) · [Fontes e limitações](references.md)
