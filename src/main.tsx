/**
 * TanStack Start client entry — the app shell and providers live under the router.
 * `ClerkProvider` wraps the tree in `src/routes/__root.tsx` (same role as wrapping `<App />`
 * in a Vite + React SPA).
 */
import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  );
});
