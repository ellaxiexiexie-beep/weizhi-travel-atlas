import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/zcool-xiaowei/400.css";
import "@fontsource-variable/noto-serif-sc/wght.css";
import "@fontsource-variable/noto-sans-sc/wght.css";
import "@fontsource-variable/bodoni-moda/wght.css";
import App from "./App";
import "./styles.css";
import "./atlas-redesign.css";
import "./atlas-opening.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
