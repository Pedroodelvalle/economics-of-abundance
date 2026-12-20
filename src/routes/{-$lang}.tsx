import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { isLocalePrefix } from "@/lib/locale";

export const Route = createFileRoute("/{-$lang}")({
  beforeLoad: ({ params }) => {
    if (params.lang !== undefined && !isLocalePrefix(params.lang)) throw notFound();
  },
  component: Outlet,
});
