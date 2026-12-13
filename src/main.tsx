import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

// iOS Safari ignoriert `user-scalable=no` teilweise → Pinch-Zoom hier unterbinden.
// (Doppeltipp-Zoom verhindert `touch-action: manipulation` in index.css, ohne
// dabei schnelle Taps zu verschlucken wie der frühere touchend-Hack.)
for (const type of ["gesturestart", "gesturechange", "gestureend"]) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
