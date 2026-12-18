import type { DatosPrestamo, ResultadoValidacion } from "./tipos";
export const PATRON_NOMBRE = /^[A-Za-zÁÉÍÓÚÜáéíóúüÑñ ]+$/;
const PATRON_DECIMAL = /^\d+(?:[.,]\d{1,2})?$/;

export function esEnteroEnRango(
    valor: unknown,
    minimo: number,
    maximo: number
): boolean {
    return (
        typeof valor === "number" &&
        Number.isInteger(valor) &&
        valor >= minimo &&
        valor <= maximo
    );
}

export function obtenerErrorPrestamo(prestamo: unknown): string {

    if (
        typeof prestamo !== "object" ||
        prestamo === null ||
        !("prestatario" in prestamo) ||
        typeof prestamo.prestatario !== "string" ||
        !prestamo.prestatario.trim()
    ) {
        return "El nombre es obligatorio.";
    }

    if (
        prestamo.prestatario.length > 30 ||
        !PATRON_NOMBRE.test(prestamo.prestatario)
    ) {
        return "Usa solo letras y espacios en el nombre, hasta 30 caracteres.";
    }

    if (
        !("montoCentavos" in prestamo) ||
        !esEnteroEnRango(prestamo.montoCentavos, 100, 10000000)
    ) {
        return "El monto debe estar entre $1 y $100000.";
    }

    if (
        !("tasaAnualCentesimas" in prestamo) ||
        !esEnteroEnRango(prestamo.tasaAnualCentesimas, 0, 10000)
    ) {
        return "El interés anual debe estar entre 0% y 100%.";
    }

    if (
        !("meses" in prestamo) ||
        !esEnteroEnRango(prestamo.meses, 1, 60)
    ) {
        return "El plazo debe estar entre 1 y 60 meses.";
    }

    return "";
}

function convertirACentesimas(texto: string): number {
    const [entera = "", decimal = ""] = texto
        .replace(",", ".")
        .split(".");

    return Number(entera) * 100 +
        Number(decimal.padEnd(2, "0"));
}

export function procesarEntradaPrestamo(
    prestatario: string,
    monto: string,
    tasaAnual: string,
    meses: string
): ResultadoValidacion {

    if (!PATRON_DECIMAL.test(monto)) {
        return {
            valido: false,
            error: "Monto inválido. Usa coma o punto y hasta dos decimales."
        };
    }

    if (!PATRON_DECIMAL.test(tasaAnual)) {
        return {
            valido: false,
            error: "Interés inválido. Usa coma o punto y hasta dos decimales."
        };
    }

    if (!/^\d+$/.test(meses)) {
        return {
            valido: false,
            error: "El plazo debe ser un número entero de meses."
        };
    }

    const prestamo: DatosPrestamo = {
        prestatario: prestatario.trim().replace(/\s+/g, " "),
        montoCentavos: convertirACentesimas(monto),
        tasaAnualCentesimas: convertirACentesimas(tasaAnual),
        meses: Number(meses)
    };

    const error = obtenerErrorPrestamo(prestamo);

    if (error) {
        return { valido: false, error };
    }

    return { valido: true, prestamo };
}