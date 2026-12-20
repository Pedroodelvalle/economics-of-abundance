import { createBrowserHistory, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createSiteRouter } from "./router";
import "./styles/index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing root");
const router = createSiteRouter(createBrowserHistory());
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
// A static host can reuse the same error document for many unmatched paths.
// Render the actual path on the client instead of hydrating a different route.
const hydrate =
  root.firstElementChild &&
  !document.head.querySelector('meta[name="robots"][content="noindex"]');
if (hydrate) router.ssr = { manifest: undefined };
await router.load();
if (hydrate) hydrateRoot(root, app);
else createRoot(root).render(app);
