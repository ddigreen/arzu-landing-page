import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const container = document.getElementById("root")!;
// Production pages are prerendered (scripts/prerender.mjs): attach to that markup
// instead of repainting it, otherwise the page flashes and every entrance
// animation replays once the script loads. The dev server serves an empty root.
if (container.hasChildNodes()) hydrateRoot(container, <App />);
else createRoot(container).render(<App />);
