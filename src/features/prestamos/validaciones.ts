import type { DatosPrestamo, ErrorCampoPrestamo, ResultadoValidacion } from "./tipos";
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

function obtenerErroresPrestamo(prestamo: unknown): ErrorCampoPrestamo[] {

    if (typeof prestamo !== "object" || prestamo === null) {
        return [{ campo: "prestatario", error: "El nombre es obligatorio." }];
    }

    const errores: ErrorCampoPrestamo[] = [];

    if (
        !("prestatario" in prestamo) ||
        typeof prestamo.prestatario !== "string" ||
        !prestamo.prestatario.trim()
    ) {
        errores.push({ campo: "prestatario", error: "El nombre es obligatorio." });
    } else if (
        prestamo.prestatario.length > 30 ||
        !PATRON_NOMBRE.test(prestamo.prestatario)
    ) {
        errores.push({
            campo: "prestatario",
            error: "Usa solo letras y espacios en el nombre, hasta 30 caracteres."
        });
    }

    if (
        !("montoCentavos" in prestamo) ||
        !esEnteroEnRango(prestamo.montoCentavos, 100, 10000000)
    ) {
        errores.push({ campo: "monto", error: "El monto debe estar entre $1 y $100000." });
    }

    if (
        !("tasaAnualCentesimas" in prestamo) ||
        !esEnteroEnRango(prestamo.tasaAnualCentesimas, 0, 10000)
    ) {
        errores.push({ campo: "tasaAnual", error: "El interés anual debe estar entre 0% y 100%." });
    }

    if (
        !("meses" in prestamo) ||
        !esEnteroEnRango(prestamo.meses, 1, 60)
    ) {
        errores.push({ campo: "meses", error: "El plazo debe estar entre 1 y 60 meses." });
    }

    return errores;
}

export function obtenerErrorPrestamo(prestamo: unknown): string {
    return obtenerErroresPrestamo(prestamo)[0]?.error ?? "";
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

    const formatoMontoValido = PATRON_DECIMAL.test(monto);
    const formatoTasaValido = PATRON_DECIMAL.test(tasaAnual);
    const formatoPlazoValido = /^\d+$/.test(meses);
    const erroresFormato: ErrorCampoPrestamo[] = [];

    if (!formatoMontoValido) {
        erroresFormato.push({
            campo: "monto",
            error: "Monto inválido. Usa coma o punto y hasta dos decimales."
        });
    }

    if (!formatoTasaValido) {
        erroresFormato.push({
            campo: "tasaAnual",
            error: "Interés inválido. Usa coma o punto y hasta dos decimales."
        });
    }

    if (!formatoPlazoValido) {
        erroresFormato.push({
            campo: "meses",
            error: "El plazo debe ser un número entero de meses."
        });
    }

    const prestamo: DatosPrestamo = {
        prestatario: prestatario.trim().replace(/\s+/g, " "),
        montoCentavos: formatoMontoValido ? convertirACentesimas(monto) : NaN,
        tasaAnualCentesimas: formatoTasaValido ? convertirACentesimas(tasaAnual) : NaN,
        meses: formatoPlazoValido ? Number(meses) : NaN
    };

    const erroresDatos = obtenerErroresPrestamo(prestamo).filter(
        ({ campo }) => !erroresFormato.some(error => error.campo === campo)
    );
    const errores = [...erroresFormato, ...erroresDatos];
    const primerError = errores[0];

    if (primerError) {
        return { valido: false, ...primerError, errores };
    }

    return { valido: true, prestamo };
}
