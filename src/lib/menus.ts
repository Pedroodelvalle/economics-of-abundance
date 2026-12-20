// Native disclosures keep the navigation accessible before React loads.
export function bindMenus(node: HTMLElement | null) {
  if (!node) return;
  const nav = node;
  const openMenu = () => nav.querySelector<HTMLDetailsElement>("details[open]");
  function dismissOutside(event: Event) {
    const menu = openMenu();
    if (menu && event.target instanceof Node && !menu.contains(event.target)) {
      menu.open = false;
    }
  }
  function follow(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest("a")) {
      const menu = openMenu();
      if (menu) menu.open = false;
    }
  }
  function handleKey(event: KeyboardEvent) {
    const target = event.target;
    if (!(target instanceof Element) || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const menu = target.closest("details");
    if (!menu) return;
    if (event.key === "Escape" && menu.open) {
      event.preventDefault();
      menu.open = false;
      menu.querySelector("summary")?.focus();
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    menu.open = true;
    const links = Array.from(menu.querySelectorAll("a"));
    const index = target instanceof HTMLAnchorElement ? links.indexOf(target) : -1;
    const next =
      event.key === "ArrowDown" ? index + 1 : index <= 0 ? links.length - 1 : index - 1;
    links[next % links.length]?.focus();
  }
  document.addEventListener("pointerdown", dismissOutside);
  document.addEventListener("focusin", dismissOutside);
  nav.addEventListener("click", follow);
  nav.addEventListener("keydown", handleKey);
  return () => {
    document.removeEventListener("pointerdown", dismissOutside);
    document.removeEventListener("focusin", dismissOutside);
    nav.removeEventListener("click", follow);
    nav.removeEventListener("keydown", handleKey);
  };
}
