/** Statik derlemenin (vite.static.config.ts) giriş noktası: sunucu olmadan, tarayıcıda çalışan sürüm. */
import "./styles.css";
import { createRoot } from "react-dom/client";
import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

const queryClient = new QueryClient();
const router = createRouter({
  routeTree,
  context: { queryClient },
  // Kök dizinde "/" ; alt dizine kurulumda (STATIC_BASE=/demo/) o dizin.
  basepath: import.meta.env.BASE_URL,
  scrollRestoration: true,
  defaultPreloadStaleTime: 0,
});

// HTML'deki hazır başlık etiketleri yalnızca betik çalışmadan önce geçerlidir; sonrasını rota yönetir (tek <title>).
document.querySelectorAll("[data-static-head]").forEach((el) => el.remove());

const root = document.getElementById("root");
if (root) createRoot(root).render(<RouterProvider router={router} />);
