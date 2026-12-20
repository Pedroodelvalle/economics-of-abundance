import { term } from "@/lib/locale";

// New data sources appear with their indicators. The original papers retain their own bibliography.
export const sources = {
  ccia: {
    title: term(
      "CCIA and Morning Consult, SPICE, figure 45",
      "CCIA e Morning Consult, SPICE, figura 45",
    ),
    url: "https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=55",
  },
  cciaInfluence: {
    title: term(
      "CCIA and Morning Consult, SPICE, figure 43",
      "CCIA e Morning Consult, SPICE, figura 43",
    ),
    url: "https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=53",
  },
  cciaCheckout: {
    title: term(
      "SPICE, place of payment, figure 44",
      "SPICE, onde a pessoa pagou, figura 44",
    ),
    url: "https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=54",
  },
  cciaUse: {
    title: term("SPICE, reported use, figure 41", "SPICE, relatos de uso, figura 41"),
    url: "https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=52",
  },
  cciaTrust: {
    title: term(
      "SPICE, trust, figure 46 and survey methods on p. 65",
      "SPICE, confiança, figura 46 e método na p. 65",
    ),
    url: "https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=56",
  },
  twinsPaper: {
    title: term(
      "Peng et al., product choices, appendix J.4 (preprint)",
      "Peng e colegas, escolhas de produtos, apêndice J.4 (preliminar)",
    ),
    url: "https://arxiv.org/pdf/2509.19088v5#page=119",
  },
  twinsFiles: {
    title: term("Survey instrument and choices", "Questionário e escolhas"),
    url: "https://github.com/TianyiPeng/Twin-2K-500-Mega-Study/tree/afe2bb933fce377ed196f441a4c12962cb55a53a/.dat/context_effects/raw_data",
  },
  twinsData: {
    title: term("Archived model responses", "Respostas originais do modelo"),
    url: "https://github.com/TianyiPeng/Twin-2K-500-Mega-Study/tree/afe2bb933fce377ed196f441a4c12962cb55a53a/results/context_effects",
  },
  heardPaper: {
    title: term("Yin, Jia & Wakslak, PNAS, table 1", "Yin, Jia e Wakslak, PNAS, tabela 1"),
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10998586/",
  },
  heardData: {
    title: term("OSF data and questionnaires", "Dados e questionários no OSF"),
    url: "https://osf.io/8wnmr/",
  },
  promotion: {
    title: term(
      "Salvi et al., study 1, tables 4–7 (preprint)",
      "Salvi e outros, estudo 1, tabelas 4 a 7 (preliminar)",
    ),
    url: "https://arxiv.org/pdf/2604.04263v1#page=18",
  },
  promotionDesign: {
    title: term(
      "Instructions, incentives and debriefing",
      "Instruções, incentivos e explicações aos participantes",
    ),
    url: "https://arxiv.org/pdf/2604.04263v1#page=9",
  },
  giftPaper: {
    title: term("Fu, Dose and Dimitriu, studies 1–5", "Fu, Dose e Dimitriu, estudos 1 a 5"),
    url: "https://doi.org/10.1002/mar.22050",
  },
  giftFile: {
    title: term(
      "University of Exeter, paper and appendices (PDF)",
      "Universidade de Exeter, artigo e apêndices (PDF)",
    ),
    url: "https://ndownloader.figshare.com/files/56857187",
  },
  cards: {
    title: term(
      "Bursztyn et al., figure II and table I",
      "Bursztyn e outros, figura II e tabela I",
    ),
    url: "https://home.uchicago.edu/~bursztyn/Status_Goods.pdf#page=13",
  },
  cardData: {
    title: term(
      "Harvard Dataverse, experiment records",
      "Harvard Dataverse, dados dos experimentos",
    ),
    url: "https://doi.org/10.7910/DVN/UXMULN",
  },
  peers: {
    title: term(
      "Bursztyn et al., parents’ decisions, PNAS",
      "Bursztyn e outros, decisões dos pais, PNAS",
    ),
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13439080/",
  },
  peerTables: {
    title: term("Supplement, experiments 7 and 8", "Suplemento, experimentos 7 e 8"),
    url: "https://pmc-oa-opendata.s3.amazonaws.com/PMC13439080.1/pnas.2533193123.sapp.pdf",
  },
  costlyDelay: {
    title: term("Frank et al., study 2A, figure 2", "Frank e colegas, estudo 2A, figura 2"),
    url: "https://onlinelibrary.wiley.com/doi/full/10.1002/mar.70074",
  },
  maize: {
    title: term("Bergquist and Dinerstein, table 1", "Bergquist e Dinerstein, tabela 1"),
    url: "https://www.povertyactionlab.org/sites/default/files/research-paper/6372_Competition-%26amp%3B-Entry-in-Ag-Mkts_Kenya_Dec2020.pdf#page=16",
  },
  maizeTrial: {
    title: term("Trial registration · AEA", "Registro do experimento na AEA"),
    url: "https://www.socialscienceregistry.org/trials/682",
  },
  socialAd: {
    title: term("Bakshy et al., sections 5 and 6", "Bakshy e colegas, seções 5 e 6"),
    url: "https://arxiv.org/pdf/1206.4327v1#page=7",
  },
  copilotTime: {
    title: term("Dillon et al., table 2, p. 9", "Dillon e colegas, tabela 2, p. 9"),
    url: "https://arxiv.org/pdf/2504.11436v4#page=9",
  },
  familyBrazil: {
    title: term(
      "Family · Integrated Values Surveys via Our World in Data",
      "Família · Integrated Values Surveys, via Our World in Data",
    ),
    url: "https://ourworldindata.org/grapher/how-important-family-is-to-people-in-life?country=~BRA",
  },
  friendsBrazil: {
    title: term(
      "Friends · Integrated Values Surveys via Our World in Data",
      "Amigos · Integrated Values Surveys, via Our World in Data",
    ),
    url: "https://ourworldindata.org/grapher/how-important-friends-are-to-people-in-life?country=~BRA",
  },
  brazilForm: {
    title: term(
      "Brazilian questionnaire, 1991–92, items 7A and 7B",
      "Questionário brasileiro de 1991 e 1992, perguntas 7A e 7B",
    ),
    url: "https://catalog.ihsn.org/catalog/9070/download/92499#page=13",
  },
  meaning: {
    title: term(
      "Pew Research Center, question 36, pp. 79–80",
      "Pew Research Center, pergunta 36, pp. 79 e 80",
    ),
    url: "https://www.pewresearch.org/global/wp-content/uploads/sites/2/2021/11/PG_11.18.21_meaning-in-life_fullreport.pdf#page=79",
  },
  meaningMethods: {
    title: term(
      "Pew Research Center, meaning in relationships",
      "Pew Research Center, sentido da vida e relações pessoais",
    ),
    url: "https://www.pewresearch.org/global/2021/11/18/finding-meaning-in-others/",
  },
  finalHouseholds: {
    title: term(
      "World Bank, households and nonprofit institutions",
      "Banco Mundial, famílias e instituições sem fins lucrativos",
    ),
    url: "https://databank.worldbank.org/metadataglossary/world-development-indicators/series/NE.CON.PRVT.ZS",
  },
  finalGovernment: {
    title: term("World Bank, general government", "Banco Mundial, governo geral"),
    url: "https://databank.worldbank.org/metadataglossary/world-development-indicators/series/NE.CON.GOVT.ZS",
  },
  accounts: {
    title: term(
      "UN, System of National Accounts 2025, §§9.45 and 10.37",
      "ONU, Sistema de Contas Nacionais 2025, §§9.45 e 10.37",
    ),
    url: "https://unstats.un.org/Unsd/nationalaccount/docs/2025_SNA_Pre-edit.pdf",
  },
  extinctionStudy: {
    title: term(
      "Coleman et al., Scientific Reports, studies 1a and 2",
      "Coleman e colegas, Scientific Reports, estudos 1a e 2",
    ),
    url: "https://www.nature.com/articles/s41598-026-39070-w",
  },
  extinctionFiles: {
    title: term(
      "Survey wording, data and analysis files",
      "Questionários, dados e análises",
    ),
    url: "https://osf.io/kg9fw/",
  },
  xptStudy: {
    title: term(
      "Karger et al., forecasting tournament, table 2",
      "Karger e outros, torneio de previsões, tabela 2",
    ),
    url: "https://doi.org/10.1016/j.ijforecast.2024.11.008",
  },
  xptQuestion: {
    title: term(
      "XPT, question 4 and resolution criteria",
      "XPT, pergunta 4 e critérios de avaliação",
    ),
    url: "https://github.com/forecastingresearch/xpt-lib/blob/251acb5254448c9bdb4caa4b5011481c2c149aef/QuestionInfo.csv",
  },
  xptSource: {
    title: term(
      "Forecasting Research Institute, replication files",
      "Forecasting Research Institute, dados e código originais",
    ),
    url: "https://github.com/forecastingresearch/xpt-ijf-replication/tree/10773d8a2c59ca0a10936ef7f43c4689d7bbd512",
  },
  espai: {
    title: term(
      "Grace et al., section 4.3 and figure E9",
      "Grace e outros, seção 4.3 e figura E9",
    ),
    url: "https://jair.org/index.php/jair/article/download/19087/27230/49506#page=10",
  },
  espaiQuestions: {
    title: term("2023 questionnaire, pp. 78–79", "Questionário de 2023, pp. 78 e 79"),
    url: "https://wiki.aiimpacts.org/_media/ai_timelines/predictions_of_human-level_ai_timelines/ai_timeline_surveys/2023_espai_paid.pdf#page=78",
  },
  espaiTable: {
    title: term("Author manuscript, version 3, table 2", "Versão 3 dos autores, tabela 2"),
    url: "https://arxiv.org/pdf/2401.02843v3#page=15",
  },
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
  netflixEarlier: {
    title: term(
      "Netflix, viewing report for January–June 2025",
      "Netflix, audiência de janeiro a junho de 2025",
    ),
    url: "https://about.netflix.com/en/news/what-we-watched-the-first-half-of-2025",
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
  ieaTasks: {
    title: term(
      "IEA, energy per AI task, p. 9",
      "AIE, consumo de energia por tarefa de IA, p. 9",
    ),
    url: "https://www.iea.org/files/3179f7f8-01f6-4dd6-bffa-c9f7b73f1dc9/KeyQuestionsonEnergyandAI.pdf#page=9",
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
    ids: ["sequoia", "iea", "ieaTasks", "nvidia", "nvidiaArchive"],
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
