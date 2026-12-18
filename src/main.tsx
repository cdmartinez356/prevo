import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";

const contenedor = document.getElementById("root");

if (!contenedor) {
    throw new Error("No se encontró el contenedor de Prevo.");
}

createRoot(contenedor).render(<App />);