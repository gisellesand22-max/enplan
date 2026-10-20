import { createFileRoute, Outlet } from "@tanstack/react-router";

// Pathless layout for /business/$businessId/* — TanStack Router treats this
// file as the parent of both business.$businessId.index.tsx (the detail
// page) and business.$businessId.activate.$promoId.tsx (the activation
// flow) because their paths share this prefix. It must render an <Outlet/>
// or the child route never mounts (the URL/title change but the screen
// stays frozen on whatever was there before — that was the actual bug).
export const Route = createFileRoute("/business/$businessId")({
  component: Outlet,
});
