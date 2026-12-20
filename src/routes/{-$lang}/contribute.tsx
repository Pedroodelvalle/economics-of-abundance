import { createFileRoute } from "@tanstack/react-router";
import { Participate } from "@/components/community";
export const Route = createFileRoute("/{-$lang}/contribute")({ component: Participate });
