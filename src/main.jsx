import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.jsx";
import MenuBoard from "./components/board/MenuBoard.jsx";
import { CartProvider } from "./state/cart.jsx";
import { TableOrderProvider } from "./state/tableOrder.jsx";
import { SlicerProvider } from "./state/slicer.jsx";
import { applyDocumentLang, redirectToPreferredLang } from "./i18n/index.js";

/* /board is the screen bolted to the wall in the restaurant — a full-screen
   dish slideshow, not a page a guest navigates to. There is no router on this
   site (one page, anchor-scrolled), so the one non-menu surface is switched on
   the pathname here rather than by pulling in a routing dependency for it.
   Vercel's SPA catch-all already serves index.html for the URL. */
const isBoard = window.location.pathname.replace(/\/+$/, "") === "/board";

/* Splash gate removed: visitors land straight on the menu — the hero carries
   the brand statement. (Landing splash component/styles deleted 2026-06-12.) */
function Root() {
  return isBoard ? <MenuBoard /> : <App />;
}

/* Language lives in the URL (/ru …). A guest who explicitly chose a language
   earlier and opens the bare "/" is sent back to it; the board is exempt — it is
   a wall screen, not a guest. See i18n/index.js. */
const redirecting = !isBoard && redirectToPreferredLang();
applyDocumentLang();

if (!redirecting) createRoot(document.getElementById("root")).render(
  <StrictMode>
    <CartProvider>
      <TableOrderProvider>
      {/* The slice counter is self-contained — it feeds nothing but its own
          readout, and deliberately does not touch the order. */}
      <SlicerProvider>
        <Root />
      </SlicerProvider>
      </TableOrderProvider>
    </CartProvider>
  </StrictMode>
);
