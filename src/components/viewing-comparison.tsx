import { language, term } from "@/lib/locale";
import facts from "../../research/series.json";
import { useLocale } from "./ui";

const groups = [
  ["top", term("Top 100", "100 mais vistos")],
  ["share162", term("Top 162", "162 mais vistos")],
  ["share174", term("Top 174", "174 mais vistos")],
  ["percentile", term("Top 1%", "1% mais visto")],
] as const;

export function ViewingComparison() {
  const lang = useLocale();
  const first = facts.netflix.find((d) => d.period === "2025H1");
  const next = facts.netflix.find((d) => d.period === "2026H1");
  if (!first || !next) throw new Error("Missing viewing comparison");
  const share = new Intl.NumberFormat(language[lang], {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return (
    <section id="same-size" aria-labelledby="viewing-question">
      <h2 id="viewing-question">
        {
          term(
            "What if the list stayed the same size?",
            "E se a lista tivesse o mesmo tamanho?",
          )[lang]
        }
      </h2>
      <p>
        {
          term(
            "In early 2025, 162 entries made the top 1%. A year later, that list had room for 174. We ranked films and shows again, this time holding the number of places fixed. The titles can change.",
            "No começo de 2025, 162 títulos entravam na lista do 1% mais visto. Um ano depois, já cabiam 174. Refizemos a conta com o mesmo número de vagas nos dois anos. Os títulos podem mudar.",
          )[lang]
        }
      </p>
      <div className="table-scroll viewing-table">
        <table>
          <caption className="sr-only">
            {
              term(
                "Share of Netflix hours for named entries",
                "Fatia das horas assistidas na Netflix entre os títulos identificados",
              )[lang]
            }
          </caption>
          <thead>
            <tr>
              <th scope="col">{term("Group", "Grupo")[lang]}</th>
              <th scope="col">{term("H1 2025", "1º sem. 2025")[lang]}</th>
              <th scope="col">{term("H1 2026", "1º sem. 2026")[lang]}</th>
            </tr>
          </thead>
          <tbody>
            {groups.map(([key, label]) => (
              <tr key={key}>
                <th scope="row">{label[lang]}</th>
                <td>{share.format(first[key])}%</td>
                <td>{share.format(next[key])}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {
          term(
            "The top 162 and the top 174 each lost share even though people spent more hours watching them. The top 1% gained share. We compared each half-year with the same half a year earlier. Only this comparison reversed direction at both fixed sizes.",
            "As pessoas passaram mais horas assistindo aos 162 primeiros, mas a fatia deles no total caiu. Aconteceu o mesmo com os 174 primeiros. Já a fatia do 1% mais visto subiu. Das quatro comparações que fizemos entre semestres equivalentes, só nesta o resultado se inverteu com as duas listas de tamanho fixo.",
          )[lang]
        }
      </p>
    </section>
  );
}
