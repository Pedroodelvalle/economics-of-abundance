import { readFile } from "node:fs/promises";
import { marked } from "marked";
import type { Plugin } from "vite";

// Keep the cited Markdown editions intact. Use the site's wording in the reading view.
function readingCopy(body: string) {
  return body
    .replace("an essay by Julien Bek", "an article by Julien Bek")
    .replace("This essay examines", "I look at")
    .replace("the original essay", "the first article")
    .replace(
      "Conceptual essay without peer review.",
      "This draft hasn’t been peer reviewed.",
    )
    .replace("Este ensaio investiga quem captura", "Quero entender quem fica com")
    .replace("laboratórios, dados e ensaios", "laboratórios, dados e testes clínicos")
    .replace("no ensaio original", "no primeiro artigo")
    .replace(
      "Ensaio conceitual sem revisão por pares.",
      "Este rascunho ainda não passou por revisão por pares.",
    );
}

// Parse only local, versioned manuscripts. No Markdown parser or raw HTML reaches the client.
export function researchMarkdown(): Plugin {
  return {
    name: "research-markdown",
    enforce: "pre",
    async load(id) {
      if (!id.endsWith(".md?article")) return;
      const file = id.slice(0, -8);
      this.addWatchFile(file);
      const raw = await readFile(file, "utf8");
      const marker = "<!-- reading -->";
      const start = raw.includes(marker)
        ? raw.slice(raw.indexOf(marker) + marker.length).trimStart()
        : raw.replace(/^[\s\S]*?(?=^## |^!\[)/m, "");
      const body = start.replace(
        /^\$\$\nS = \\+frac\{D\}\{P\+D\}\n\$\$$/gm,
        "S = D / (P + D)",
      );
      return `export default ${JSON.stringify(marked.lexer(readingCopy(body)))}`;
    },
  };
}
