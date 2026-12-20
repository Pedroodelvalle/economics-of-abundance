import { term } from "@/lib/locale";

export const sources = {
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
