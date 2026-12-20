import { MessagesSquare } from "lucide-react";
import { useState } from "react";
import { publications } from "@/content/publications";
import { captions } from "@/lib/art";
import { acquisitionShare, channelValue } from "@/lib/economics";
import { formatNumber, term } from "@/lib/locale";
import { issue } from "@/lib/site";
import { IconAction } from "./icon-action";
import { SourceList } from "./observatory";
import { ArticleArt, SectionLabel, TextLink, useLocale } from "./ui";

const baseline = { production: 80, acquisition: 20 };
const baselineShare = acquisitionShare(baseline.production, baseline.acquisition);

function Calculator() {
  const [production, setProduction] = useState(20);
  const [acquisition, setAcquisition] = useState(baseline.acquisition);
  const share = acquisitionShare(production, acquisition);
  const lang = useLocale();
  const money = (n: number) => (lang === "en" ? `$${n}` : `US$ ${n}`);
  const total = production + acquisition;
  const shareLabel = term(
    "Share spent on winning the customer",
    "Quanto do total vai para conquistar o cliente",
  )[lang];
  return (
    <section
      className="calculator"
      aria-label={term("Cost example", "Exemplo de custos")[lang]}
    >
      <SectionLabel>
        {term("Cost per pair sold", "Custo por par vendido")[lang]}
      </SectionLabel>
      <label htmlFor="production">
        {term("Making the shoes", "Fabricar o par")[lang]}
        <b aria-hidden="true">{money(production)}</b>
      </label>
      <input
        id="production"
        type="range"
        min="1"
        max="100"
        value={production}
        aria-valuetext={money(production)}
        onChange={(e) => setProduction(e.currentTarget.valueAsNumber)}
      />
      <label htmlFor="acquisition">
        {term("Winning a customer", "Conquistar um cliente")[lang]}
        <b aria-hidden="true">{money(acquisition)}</b>
      </label>
      <input
        id="acquisition"
        type="range"
        min="0"
        max="100"
        value={acquisition}
        aria-valuetext={money(acquisition)}
        onChange={(e) => setAcquisition(e.currentTarget.valueAsNumber)}
      />
      <div className="comparison">
        <p>{shareLabel}</p>
        <div>
          <span>{term("Before", "Antes")[lang]}</span>
          <span className="cost-bar">
            <span style={{ width: `${baselineShare}%` }} />
          </span>
          <b>{baselineShare}%</b>
        </div>
        <div>
          <span>{term("Now", "Agora")[lang]}</span>
          <span className="cost-bar">
            <span style={{ width: `${share}%` }} />
          </span>
          <output htmlFor="production acquisition" aria-label={shareLabel}>
            {formatNumber(share, lang, 1)}%
          </output>
        </div>
      </div>
      <div className="calculator-foot">
        <span>
          {term("Total per pair", "Total por par")[lang]} · {money(total)}
        </span>
        <button
          type="button"
          onClick={() => {
            setProduction(baseline.production);
            setAcquisition(baseline.acquisition);
          }}
        >
          {term("Reset to baseline", "Voltar aos valores iniciais")[lang]}
        </button>
      </div>
    </section>
  );
}

function ChannelExample() {
  const lang = useLocale();
  const [other, setOther] = useState(9);
  const value = channelValue(10, 6, other, 40);
  const money = (n: number) => (lang === "en" ? `$${n}` : `US$ ${n}`);
  return (
    <div className="channel-example" id="alternative">
      <p>
        {
          term(
            "Take a made-up example. Without the ad, you sell six pairs. With it, ten. At $40 per pair after other costs, the ad brings in an extra $160 before you pay for it.",
            "Vamos supor que você venda seis pares sem anunciar e dez com o anúncio. Se sobram US$ 40 por par depois dos outros custos, o anúncio trouxe US$ 160 a mais. Falta pagar por ele.",
          )[lang]
        }
      </p>
      <p>
        {
          term(
            "Now suppose a local running club offers to feature your shoes for free instead. How much would you still pay the newsletter?",
            "Agora imagine que, em vez de anunciar, você possa divulgar o tênis de graça num grupo de corrida. Quanto ainda valeria a pena pagar pelo anúncio?",
          )[lang]
        }
      </p>
      <div className="alternative-input">
        <label htmlFor="club-sales">
          {
            term(
              "Total pairs sold if you choose the club",
              "Pares vendidos se você escolher o grupo",
            )[lang]
          }{" "}
          <strong>{other}</strong>
        </label>
        <input
          id="club-sales"
          type="range"
          min={6}
          max={10}
          step={1}
          value={other}
          onChange={(e) => setOther(e.currentTarget.valueAsNumber)}
        />
        <div className="channel-result" aria-live="polite">
          <p>
            {
              term(
                "Most you could pay and break even against the club",
                "Quanto dá pra pagar e ainda empatar com o grupo",
              )[lang]
            }
          </p>
          <strong>{money(value.ceiling)}</strong>
        </div>
      </div>
      <p>
        {
          term(
            "The ad still brings in four more sales than doing nothing. What it can earn depends on your best other option. The publisher still has costs of its own.",
            "O anúncio continua trazendo quatro vendas a mais do que não fazer nada. O que muda é quanto você pagaria por ele. E quem publica a newsletter ainda tem os próprios custos.",
          )[lang]
        }
      </p>
    </div>
  );
}

export function Study() {
  const lang = useLocale();
  return (
    <div className="study wrap">
      <div className="prose">
        <p>
          {
            term(
              "You’ve designed your first running shoe. Now you have to convince someone who’s worn the same brand for ten years to try yours.",
              "Você criou seu primeiro tênis de corrida. Agora precisa convencer alguém que usa a mesma marca há dez anos a experimentar o seu.",
            )[lang]
          }
        </p>
        <ArticleArt name="race" alt={captions.race[lang]} />
        <p>
          {
            term(
              "Suppose you find a way to cut the cost of making a pair from $80 to $20. Winning a customer still costs $20. That same expense has gone from a fifth of the total to half.",
              "Imagine que você consiga baixar o custo de fabricar um par de US$ 80 para US$ 20. Conquistar o cliente continua custando US$ 20. O que antes era um quinto da conta agora é metade.",
            )[lang]
          }
        </p>
        <Calculator />
        <p>
          {
            term(
              "What if you could win that customer for just $10? That’s half what you paid at first, yet it still accounts for a third of the $30 you spend per pair.",
              "E se você conquistasse o cliente por apenas US$ 10? É metade do que você gastava no começo e ainda representa um terço dos US$ 30 por par.",
            )[lang]
          }
        </p>
        <h2>{term("Who earns more?", "Quem ganha mais?")[lang]}</h2>
        <p>
          {
            term(
              "You buy an ad in a running newsletter. How many readers would have bought the shoes anyway? Send a random group the same issue without the ad and we can estimate the difference.",
              "Você anuncia numa newsletter sobre corrida. Quantos leitores levariam o tênis de qualquer jeito? Pra descobrir, dá pra sortear uma parte dos leitores e mandar a eles a mesma edição sem o anúncio.",
            )[lang]
          }
        </p>
        <ChannelExample />
        <p>
          {
            term(
              "We’d compare similar businesses in two markets. In one, AI makes it much cheaper to get started. In the other, little changes. For each extra sale, we’d track what the seller paid and what the newsletter or platform kept after costs, fees and returns.",
              "Queremos comparar empresas parecidas em dois mercados. Em um, a IA torna bem mais barato abrir um negócio. No outro, pouca coisa muda. A cada venda extra, quanto a empresa pagou? Quanto sobrou para a newsletter ou a plataforma depois dos custos, taxas e devoluções?",
            )[lang]
          }
        </p>
        <p>
          {
            term(
              "We expect more bargaining power for a channel that brings in customers the seller would struggle to reach elsewhere. We’d reconsider if their profits fell most in the first market, both per extra sale and in total.",
              "Nossa aposta vale pra quem traz clientes que a loja teria dificuldade de encontrar sozinha. Se nesse primeiro mercado o lucro de quem divulga cair mais, tanto no total quanto por venda a mais, vai ser preciso rever a ideia.",
            )[lang]
          }
        </p>
        <h2>{term("What have you seen?", "E na sua experiência?")[lang]}</h2>
        <p>
          {
            term(
              "We haven’t run this study yet. A counterexample, a better comparison or public, aggregated figures would help. Please leave out personal, customer and confidential information.",
              "Ainda não fizemos esse estudo. Um caso que contrarie a ideia, uma comparação melhor ou dados públicos agregados já ajudariam. Deixe de fora dados pessoais, registros de clientes e informações confidenciais.",
            )[lang]
          }
        </p>
      </div>
      <div className="link-row">
        <IconAction
          href={issue(4)}
          label={term("Join discussion on GitHub", "Conversar no GitHub")[lang]}
        >
          <MessagesSquare aria-hidden="true" />
        </IconAction>
      </div>
      <div className="study-sources" id="references">
        <h2>{term("References", "Referências")[lang]}</h2>
        <SourceList ids={["influence", "demand"]} />
        <p className="reading-note">
          {
            term(
              "At eBay, revenue per dollar sold rose in 2025 while operating income per dollar fell. The company reports both totals, but cannot tell us which sales would have happened elsewhere.",
              "Em 2025, a receita do eBay por dólar vendido subiu e o lucro operacional por dólar caiu. Os balanços trazem os dois totais, mas não mostram quais vendas aconteceriam em outro lugar.",
            )[lang]
          }{" "}
          <TextLink href="/data/ebay-distribution">
            {term("Check eBay’s figures", "Conferir os números do eBay")[lang]}
          </TextLink>
        </p>
        <div className="link-row">
          <TextLink href={`${publications.manuscript.path}#gains`}>
            {term("See the math", "Ver as contas")[lang]}
          </TextLink>
          <TextLink href="/about#disclosure">
            {term("Conty and this project", "A Conty e este projeto")[lang]}
          </TextLink>
        </div>
      </div>
    </div>
  );
}
