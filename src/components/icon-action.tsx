import type { ReactNode } from "react";
import { GitHubIcon } from "./social-icons";

type Props = {
  label: string;
  className?: string;
} & (
  | { href: string; children?: ReactNode }
  | { onClick: () => void; dialog?: boolean; children: ReactNode }
);

// Escape dismisses a hint without moving the reader's pointer or keyboard focus.
export function dismissIconHints(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  for (const icon of document.querySelectorAll(".icon-action:is(:hover, :focus-visible)")) {
    if (icon.hasAttribute("data-dismissed")) continue;
    icon.setAttribute("data-dismissed", "");
    const restore = () => {
      icon.removeAttribute("data-dismissed");
      icon.removeEventListener("pointerleave", restore);
      icon.removeEventListener("blur", restore);
    };
    icon.addEventListener("pointerleave", restore);
    icon.addEventListener("blur", restore);
  }
}

// The accessible name doubles as the visible hint on hover or keyboard focus.
export function IconAction({ label, className = "", children, ...action }: Props) {
  const attrs = {
    "aria-label": label,
    className: `icon-action ${className}`.trim(),
  };
  if ("href" in action) {
    const external = /^https?:/.test(action.href);
    return (
      <a
        {...attrs}
        href={action.href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        {children ?? <GitHubIcon />}
      </a>
    );
  }
  return (
    <button
      {...attrs}
      type="button"
      aria-haspopup={action.dialog ? "dialog" : undefined}
      onClick={action.onClick}
    >
      {children}
    </button>
  );
}
