import { MessagesSquare } from "lucide-react";
import { useState } from "react";
import { publications } from "@/content/publications";
import { captions } from "@/lib/art";
import { acquisitionShare } from "@/lib/economics";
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
              "Você anuncia numa newsletter sobre corrida. Quantos leitores já comprariam o tênis de qualquer jeito? Dá para estimar a diferença se um grupo sorteado receber a mesma edição sem o anúncio.",
            )[lang]
          }
        </p>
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
              "Our bet is that cheaper production gives whoever brings in the customer more bargaining power. We’d reconsider if their profits fell most in the first market, both per extra sale and in total.",
              "Nossa aposta é que, quando produzir fica mais barato, quem traz o cliente ganha poder de negociação. Vamos rever essa aposta se o lucro dos intermediários cair mais no primeiro mercado, tanto por venda extra quanto no total.",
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
