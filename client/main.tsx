import { createRoot } from "react-dom/client";
import App from "./App";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

// Check if root already exists (for HMR safety)
const existingRoot = (rootElement as any)._reactRootContainer;

if (existingRoot) {
  existingRoot.render(<App />);
} else {
  createRoot(rootElement).render(<App />);
}
