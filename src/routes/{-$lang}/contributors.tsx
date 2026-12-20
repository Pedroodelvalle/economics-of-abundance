import { createFileRoute } from "@tanstack/react-router";
import { Contributors } from "@/components/community";
export const Route = createFileRoute("/{-$lang}/contributors")({ component: Contributors });
