import { Check, Copy, Download, Quote, X } from "lucide-react";
import { useRef, useState } from "react";
import type { Publication } from "@/content/publications";
import { citation } from "@/lib/citation";
import { term } from "@/lib/locale";
import { IconAction } from "./icon-action";
import { useLocale } from "./ui";

export function Cite({ paper }: { paper: Publication }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lang = useLocale();
  const [format, setFormat] = useState<"text" | "bib">("text");
  const [state, setState] = useState<"ready" | "copied" | "error">("ready");
  const title = term("Cite this work", "Citar este trabalho")[lang];
  const value = citation(paper, lang, format);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("error");
    }
  }
  return (
    <>
      <IconAction
        label={term("Cite", "Citar")[lang]}
        dialog
        onClick={() => {
          setState("ready");
          dialog.current?.showModal();
        }}
      >
        <Quote aria-hidden="true" />
      </IconAction>
      <dialog className="cite-dialog" ref={dialog} aria-label={title} closedby="any">
        <div className="cite-header">
          <h2>{title}</h2>
          <button
            type="button"
            aria-label={term("Close", "Fechar")[lang]}
            onClick={() => dialog.current?.close()}
          >
            <X size={24} strokeWidth={1.5} />
          </button>
        </div>
        <div className="toggle-group">
          {(["text", "bib"] as const).map((f) => (
            <button
              type="button"
              key={f}
              aria-pressed={f === format}
              onClick={() => {
                setFormat(f);
                setState("ready");
              }}
            >
              {f === "text" ? term("Plain text", "Texto simples")[lang] : "BibTeX"}
            </button>
          ))}
        </div>
        <pre>{value}</pre>
        <div className="cite-actions">
          <button type="button" className="button button-small" onClick={copy}>
            {state === "copied" ? <Check size={16} /> : <Copy size={16} />}
            <span aria-live="polite">
              {state === "copied"
                ? term("Copied", "Copiado")[lang]
                : term("Copy citation", "Copiar citação")[lang]}
            </span>
          </button>
          <a
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(value)}`}
            download={`del-valle-2026-${paper}.${format === "text" ? "txt" : "bib"}`}
          >
            <Download aria-hidden="true" size={16} />
            {term("Download", "Baixar")[lang]}
          </a>
        </div>
        {state === "error" && (
          <p role="alert">
            {
              term(
                "Select the citation above and copy it manually.",
                "Selecione a citação acima para copiar manualmente.",
              )[lang]
            }
          </p>
        )}
      </dialog>
    </>
  );
}
