import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./styles/global.css";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/quicksand";

const contenedor = document.getElementById("root");

if (!contenedor) {
    throw new Error("No se encontró el contenedor de Prevo.");
}

createRoot(contenedor).render(<App />);