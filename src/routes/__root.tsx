import { createRootRoute, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { Footer, Header } from "@/components/chrome";
import { dismissIconHints } from "@/components/icon-action";
import { PageHeading, TextLink, useLocale } from "@/components/ui";
import { term } from "@/lib/locale";
import { syncMetadata } from "@/lib/metadata";

export const Route = createRootRoute({ component: Layout, notFoundComponent: Missing });

function Layout() {
  const path = useLocation({ select: (location) => location.pathname });
  useEffect(() => {
    document.addEventListener("keydown", dismissIconHints);
    return () => document.removeEventListener("keydown", dismissIconHints);
  }, []);
  useEffect(() => {
    syncMetadata(path);
  }, [path]);
  return (
    <>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function Missing() {
  const locale = useLocale();
  return (
    <PageHeading
      kicker="404"
      title={term("Page not found", "Página não encontrada")[locale]}
    >
      <TextLink href="/">{term("Return home", "Voltar ao início")[locale]}</TextLink>
    </PageHeading>
  );
}
