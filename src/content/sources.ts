import { term } from "@/lib/locale";

// New data sources appear with their indicators. The original papers retain their own bibliography.
export const sources = {
  industry: {
    title: term(
      "World Bank, employment in industry",
      "Banco Mundial, emprego na indústria",
    ),
    url: "https://data.worldbank.org/indicator/SL.IND.EMPL.ZS",
  },
  iloModel: {
    title: term("ILO, how the estimates are made", "OIT, como são feitas as estimativas"),
    url: "https://ilostat.ilo.org/resources/concepts-and-definitions/ilo-modelled-estimates/",
  },
  metr: {
    title: term(
      "Becker et al., developer productivity experiment",
      "Becker e outros, experimento com programadores",
    ),
    url: "https://arxiv.org/abs/2507.09089v2",
  },
  metrData: {
    title: term(
      "METR, released observations and estimator",
      "METR, observações e cálculo originais",
    ),
    url: "https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/tree/7ff2d7670235f531dff77eff58355bd77392f396",
  },
  metrUpdate: {
    title: term(
      "METR, what changed in the follow-up",
      "METR, o que mudou no estudo seguinte",
    ),
    url: "https://metr.org/blog/2026-02-24-uplift-update/",
  },
  spotifyFinancials: {
    title: term("Spotify, investor reports by year", "Spotify, relatórios por ano"),
    url: "https://investors.spotify.com/financials/default.aspx",
  },
  netflixFirst: {
    title: term(
      "Netflix, viewing report for July–December 2023",
      "Netflix, audiência de julho a dezembro de 2023",
    ),
    url: "https://about.netflix.com/en/news/what-we-watched-the-second-half-of-2023",
  },
  netflixLast: {
    title: term(
      "Netflix, viewing report for January–June 2026",
      "Netflix, audiência de janeiro a junho de 2026",
    ),
    url: "https://about.netflix.com/en/news/what-we-watched-the-first-half-of-2026",
  },
  aces: {
    title: term(
      "Allouah et al., simulated shop, pp. 17–18",
      "Allouah e outros, loja simulada, pp. 17–18",
    ),
    url: "https://arxiv.org/pdf/2508.02630v3#page=17",
  },
  acesTables: {
    title: term(
      "Choice estimates by prompt, tables 12–14",
      "Estimativas por instrução, tabelas 12 a 14",
    ),
    url: "https://arxiv.org/pdf/2508.02630v3#page=49",
  },
  presale: {
    title: term(
      "Fang et al., pre-sale support, tables C1–C2",
      "Fang e outros, atendimento antes da venda, tabelas C1 e C2",
    ),
    url: "https://arxiv.org/pdf/2510.12049v6#page=42",
  },
  ebay2024: {
    title: term(
      "eBay, 2024 Form 10-K, items 7 and 8",
      "eBay, formulário 10-K de 2024, itens 7 e 8",
    ),
    url: "https://www.sec.gov/Archives/edgar/data/1065088/000106508825000037/ebay-20241231.htm",
  },
  ebay2025: {
    title: term(
      "eBay, 2025 Form 10-K, items 7 and 8",
      "eBay, formulário 10-K de 2025, itens 7 e 8",
    ),
    url: "https://www.sec.gov/Archives/edgar/data/1065088/000106508826000027/ebay-20251231.htm",
  },
  pew: {
    title: term(
      "Pew Research Center, questionnaire and methods, p. 11",
      "Pew Research Center, questionário e método, p. 11",
    ),
    url: "https://www.pewresearch.org/wp-content/uploads/2022/11/online-shopping-methodology-topline.pdf#page=11",
  },
  pewReport: {
    title: term(
      "Pew Research Center, shopping and social media",
      "Pew Research Center, compras e redes sociais",
    ),
    url: "https://www.pewresearch.org/short-reads/2022/11/21/for-shopping-phones-are-common-and-influencers-have-become-a-factor-especially-for-young-adults/",
  },
  adStudy: {
    title: term(
      "Johnson, Lewis and Reiley, tables 1 and 2",
      "Johnson, Lewis e Reiley, tabelas 1 e 2",
    ),
    url: "https://www.davidreiley.com/papers/WhenLessIsMore.pdf#page=20",
  },
  adCompanion: {
    title: term(
      "Companion paper on the same experiment, pp. 10–11",
      "Análise do mesmo experimento, pp. 10–11",
    ),
    url: "https://davidreiley.com/papers/LocationLocationLocation.pdf#page=10",
  },
  o3April: {
    title: term(
      "OpenAI, archived April prices, section 6.1",
      "OpenAI, tabela de abril, seção 6.1",
    ),
    url: "https://github.com/openai/openai-cookbook/blob/e60a4251bb6e9a4cec1869ae474744d1acbcfb48/examples/partners/model_selection_guide/model_selection_guide.ipynb",
  },
  o3June: {
    title: term("OpenAI, June 10 announcement", "OpenAI, anúncio de 10 de junho"),
    url: "https://community.openai.com/t/o3-is-80-cheaper-and-introducing-o3-pro/1284925",
  },
  o3Model: {
    title: term("OpenAI, o3 model and pricing", "OpenAI, modelo o3 e preços"),
    url: "https://developers.openai.com/api/docs/models/o3",
  },
  nvidiaEarly: {
    title: term(
      "NVIDIA, revenue by market through fiscal Q2 2025",
      "NVIDIA, receita por mercado até o 2º tri. fiscal de 2025",
    ),
    url: "https://s201.q4cdn.com/141608511/files/doc_financials/2025/Q225/Rev_by_Mkt_Qtrly_Trend_Q225.pdf",
  },
  nvidiaLate: {
    title: term(
      "NVIDIA, revenue by market through fiscal Q3 2027",
      "NVIDIA, receita por mercado até o 3º tri. fiscal de 2027",
    ),
    url: "https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Rev-by-Mkt-Qtrly-Trend-Q327.pdf",
  },
  erdosStats: {
    title: term(
      "Erdős Problems, definitions and caveats",
      "Erdős Problems, definições e ressalvas",
    ),
    url: "https://github.com/teorth/erdosproblems/blob/77a93b3cd751c80ddd5005cb95a05d356600458e/STATISTICS.md",
  },
  erdosHistory: {
    title: term(
      "Erdős Problems, dated catalogue history",
      "Erdős Problems, histórico do catálogo",
    ),
    url: "https://github.com/teorth/erdosproblems/blob/77a93b3cd751c80ddd5005cb95a05d356600458e/data/statistics_history.csv",
  },
  maddison: {
    title: term(
      "Angus Maddison, Growth Accounts, appendix table 1",
      "Angus Maddison, Growth Accounts, apêndice, tabela 1",
    ),
    url: "https://www.doria.fi/bitstream/handle/10024/148637/j33.pdf?isAllowed=y&sequence=1#page=118",
  },
  agriculturalHistory: {
    title: term(
      "Feeding the World, 1800–2000",
      "História econômica da agricultura mundial, 1800–2000",
    ),
    url: "https://www.researchgate.net/publication/24117946_Introduction_to_Feeding_the_World_An_Economic_History_of_World_Agriculture_1800-2000",
  },
  ilo: {
    title: term(
      "ILO, World Employment and Social Outlook",
      "OIT, Perspectivas sociais e do emprego no mundo",
    ),
    url: "https://www.ilo.org/sites/default/files/2025-01/WESO25_Trends_EN_WEB5.pdf#page=31",
  },
  agriculture: {
    title: term(
      "World Bank, employment in agriculture",
      "Banco Mundial, emprego na agricultura",
    ),
    url: "https://data.worldbank.org/indicator/SL.AGR.EMPL.ZS",
  },
  services: {
    title: term("World Bank, employment in services", "Banco Mundial, emprego em serviços"),
    url: "https://data.worldbank.org/indicator/SL.SRV.EMPL.ZS",
  },
  sequoia: {
    title: term(
      "Julien Bek, Services: The New Software",
      "Julien Bek, Services: The New Software",
    ),
    url: "https://sequoiacap.com/article/services-the-new-software",
  },
  iea: {
    title: term(
      "IEA, Key Questions on Energy and AI",
      "AIE, questões centrais sobre energia e IA",
    ),
    url: "https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary",
  },
  nvidia: {
    title: term(
      "NVIDIA, fiscal Q3 2027 results",
      "NVIDIA, resultados do 3º trimestre fiscal de 2027",
    ),
    url: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2027/default.aspx",
  },
  nvidiaArchive: {
    title: term(
      "NVIDIA, quarterly results archive",
      "NVIDIA, arquivo de resultados trimestrais",
    ),
    url: "https://investor.nvidia.com/financial-info/quarterly-results/default.aspx",
  },
  astra: {
    title: term("OpenAI, Astra evaluation", "OpenAI, avaliação do Astra"),
    url: "https://openai.com/index/introducing-gpt-6-3-astra/",
  },
  erdos: {
    title: term("Erdős Problems database", "Base de dados de problemas de Erdős"),
    url: "https://www.erdosproblems.com/",
  },
  snapshots: {
    title: term(
      "Internet Archive, Erdős Problems snapshots",
      "Internet Archive, histórico da base de Erdős",
    ),
    url: "https://web.archive.org/web/*/https://www.erdosproblems.com/",
  },
  spotify2019: {
    title: term("Spotify, 2019 annual report", "Spotify, relatório anual de 2019"),
    url: "https://www.sec.gov/Archives/edgar/data/1639920/000156459020004357/ck0001639920-20f_20191231.htm",
  },
  spotifyQ219: {
    title: term(
      "Spotify, Q2 2019 user metrics",
      "Spotify, usuários no 2º trimestre de 2019",
    ),
    url: "https://www.sec.gov/Archives/edgar/data/1639920/000119312519207706/d747373dex991.htm",
  },
  spotifyQ319: {
    title: term(
      "Spotify, Q3 2019 user metrics",
      "Spotify, usuários no 3º trimestre de 2019",
    ),
    url: "https://www.sec.gov/Archives/edgar/data/1639920/000119312519275400/d817001dex991.htm",
  },
  spotify2025: {
    title: term("Spotify, 2025 annual report", "Spotify, relatório anual de 2025"),
    url: "https://www.sec.gov/Archives/edgar/data/1639920/000162828026006874/ck0001639920-20251231.htm",
  },
  spotifyQ425: {
    title: term(
      "Spotify, 2025 quarterly user counts",
      "Spotify, usuários por trimestre em 2025",
    ),
    url: "https://s29.q4cdn.com/175625835/files/doc_financials/2025/q4/Q4-2025-Shareholder-Deck-FINAL.pdf",
  },
  spotify2026: {
    title: term(
      "Spotify, Q1 2026 earnings call",
      "Spotify, apresentação do 1º trimestre de 2026",
    ),
    url: "https://stockanalysis.com/stocks/spot/transcripts/554340-q1-2026/",
  },
  omdia: {
    title: term(
      "Omdia, YouTube viewing patterns",
      "Omdia, padrões de audiência do YouTube",
    ),
    url: "https://omdia.tech.informa.com/pr/2026/jan/youtube-reaches-29-billion-videos-as-music-and-shorts-dominate-viewing",
  },
  influence: {
    title: term(
      "Salganik, Dodds and Watts on social influence",
      "Salganik, Dodds e Watts sobre influência social",
    ),
    url: "https://pubmed.ncbi.nlm.nih.gov/16469928/",
  },
  demand: {
    title: term(
      "Blake, Nosko and Tadelis on incremental demand",
      "Blake, Nosko e Tadelis sobre demanda incremental",
    ),
    url: "https://www.nber.org/papers/w20171",
  },
};
export type Source = keyof typeof sources;
export const referenceGroups = [
  {
    id: "employment",
    title: term("Employment", "Emprego"),
    ids: ["maddison", "agriculturalHistory", "ilo", "agriculture", "services"],
  },
  {
    id: "production",
    title: term("Production", "Produção"),
    ids: ["sequoia", "iea", "nvidia", "nvidiaArchive"],
  },
  {
    id: "discovery",
    title: term("Discovery", "Descoberta"),
    ids: ["astra", "erdos", "snapshots"],
  },
  {
    id: "attention",
    title: term("Attention", "Atenção"),
    ids: [
      "spotify2019",
      "spotifyQ219",
      "spotifyQ319",
      "spotify2025",
      "spotifyQ425",
      "spotify2026",
      "omdia",
    ],
  },
  { id: "choice", title: term("Choice", "Escolha"), ids: ["influence", "demand"] },
] as const;
