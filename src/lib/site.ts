import { term } from "./locale";

export const project = "The Economics of Abundance";
export const repo = "https://github.com/Pedroodelvalle/economics-of-abundance";
export const original = "f9744af2f17e6ff6d29759db0b94274f4989efdc";
export const draftRevision = "16bfc999dfa6151fedf7e02e36032da00a3dc396";
export const agencyRevision = "d40490015630dd7eb2f0d68e548a69c7b6350d9f";
export const author = "Pedro Del Valle";
export const social = {
  website: "https://blog.appconty.com/autores/pedro-d-del-valle",
  x: "https://x.com/pedrodv",
  linkedin: "https://www.linkedin.com/in/pedro-del-valle-conty/",
  github: "https://github.com/Pedroodelvalle",
  conty: "https://appconty.com",
};
export const contribute = term("Contribute", "Contribuir");
export const articles = term("Articles", "Textos");
export const navigation = [
  {
    title: term("Research", "Pesquisa"),
    links: [
      { path: "/research", name: articles },
      { path: "/data", name: term("Data", "Dados") },
      { path: "/questions", name: term("Open questions", "Questões abertas") },
    ],
  },
  {
    title: term("About", "Sobre"),
    links: [
      { path: "/about", name: term("The project", "O projeto") },
      { path: "/contributors", name: term("Contributors", "Colaboradores") },
      { path: "/contribute", name: contribute },
    ],
  },
] as const;
export const founded = term("Started by", "Por");
export const date = term("December 2026", "Dezembro de 2026");
export const mainQuestion = term(
  "What remains scarce when intelligence becomes abundant?",
  "O que continuará escasso quando a inteligência se tornar abundante?",
);
export const mission = term(
  "We’re studying how AI changes the odds for people starting from scratch.",
  "Queremos entender como a IA muda as chances de quem começa do zero.",
);
export const issue = (n: number) => `${repo}/issues/${n}`;
export function newIssue(title: string, body: string) {
  return `${repo}/issues/new?${new URLSearchParams({ title, body })}`;
}
