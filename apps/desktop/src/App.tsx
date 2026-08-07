import React from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "@/app/router";

/**
 * Root application component.
 *
 * Renders the React Router provider. Theming and data providers are
 * configured in main.tsx. CommandPaletteProvider is configured in the
 * layout component where Router context is available.
 */
export function App(): React.ReactElement {
  return <RouterProvider router={router} />;
}
