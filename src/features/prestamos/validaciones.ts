import type { CampoPrestamo, DatosFinancierosPrestamo, DatosPrestamo, ErrorCampoPrestamo, ResultadoValidacion } from "./tipos";
export const PATRON_NOMBRE = /^[A-Za-zÁÉÍÓÚÜáéíóúüÑñ ]+$/;
const PATRON_DECIMAL = /^\d+(?:[.,]\d{1,2})?$/;
const PATRON_ENTERO = /^\d+$/;
const maximoNombre = 30;
const limites = {
    monto: { minimo: 100, maximo: 10000000, mensajeRango: "Máximo $100,000.", mensajeVacio: "Ingresa un monto." },
    tasaAnual: { minimo: 0, maximo: 10000, mensajeRango: "Entre 0 y 100 %.", mensajeVacio: "Ingresa el interés." },
    meses: { minimo: 1, maximo: 60, mensajeRango: "Entre 1 y 60 meses.", mensajeVacio: "Ingresa un plazo." }
};

type CampoFinanciero = keyof typeof limites;

function leerValorFinanciero(campo: CampoFinanciero, texto: string): number {
    if (campo === "meses") return PATRON_ENTERO.test(texto) ? Number(texto) : NaN;
    return PATRON_DECIMAL.test(texto) ? convertirACentesimas(texto) : NaN;
}

function estaEnRango(campo: CampoFinanciero, valor: unknown): boolean {
    const { minimo, maximo } = limites[campo];
    return esEnteroEnRango(valor, minimo, maximo);
}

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
        prestamo.prestatario.length > maximoNombre ||
        !PATRON_NOMBRE.test(prestamo.prestatario)
    ) {
        errores.push({
            campo: "prestatario",
            error: "Usa solo letras y espacios en el nombre, hasta 30 caracteres."
        });
    }

    if (
        !("montoCentavos" in prestamo) ||
        !estaEnRango("monto", prestamo.montoCentavos)
    ) {
        errores.push({ campo: "monto", error: "El monto debe estar entre $1 y $100000." });
    }

    if (
        !("tasaAnualCentesimas" in prestamo) ||
        !estaEnRango("tasaAnual", prestamo.tasaAnualCentesimas)
    ) {
        errores.push({ campo: "tasaAnual", error: "El interés anual debe estar entre 0% y 100%." });
    }

    if (
        !("meses" in prestamo) ||
        !estaEnRango("meses", prestamo.meses)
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

export function obtenerDatosFinancieros(
    monto: string,
    tasaAnual: string,
    plazo: string
): DatosFinancierosPrestamo | null {
    const montoCentavos = leerValorFinanciero("monto", monto);
    const tasaAnualCentesimas = leerValorFinanciero("tasaAnual", tasaAnual);
    const meses = leerValorFinanciero("meses", plazo);
    if (!estaEnRango("monto", montoCentavos) || !estaEnRango("tasaAnual", tasaAnualCentesimas) || !estaEnRango("meses", meses)) {
        return null;
    }
    return { montoCentavos, tasaAnualCentesimas, meses };
}

export function evaluarCampoFormulario(
    campo: CampoPrestamo,
    texto: string,
    alEscribir: boolean
): { aceptar: boolean; error?: string | undefined } {
    if (campo === "prestatario") {
        if (texto.length > maximoNombre) return { aceptar: false, error: "Máximo 30 caracteres." };
        if (texto && !PATRON_NOMBRE.test(texto)) return { aceptar: false, error: "Solo letras y espacios." };
        return { aceptar: true, error: !alEscribir && !texto.trim() ? "Ingresa un nombre." : undefined };
    }

    const { minimo, maximo, mensajeRango, mensajeVacio } = limites[campo];
    if (!texto) return alEscribir ? { aceptar: true } : { aceptar: true, error: mensajeVacio };

    if (campo === "meses") {
        if (!PATRON_ENTERO.test(texto)) return { aceptar: false, error: "Solo números enteros." };
    } else {
        if (/[^\d.,]/.test(texto)) return { aceptar: false, error: "Usa solo números." };
        const partes = texto.split(/[.,]/);
        if (partes.length > 2) return { aceptar: false, error: "Usa un solo separador." };
        if (!partes[0]) return { aceptar: false, error: "Ingresa un número antes del separador." };
        if ((partes[1]?.length ?? 0) > 2) return { aceptar: false, error: "Máximo 2 decimales." };
    }

    const pendiente = /[.,]$/.test(texto);
    const valor = leerValorFinanciero(campo, pendiente ? texto.slice(0, -1) : texto);
    const digitos = texto.split(/[.,]/)[0]?.length ?? 0;
    const maximoDigitos = String(campo === "meses" ? maximo : maximo / 100).length + 1;
    if (valor > maximo) return { aceptar: digitos <= maximoDigitos, error: mensajeRango };
    if (digitos > maximoDigitos) return { aceptar: false, error: `Máximo ${maximoDigitos} dígitos enteros.` };
    if (alEscribir) return { aceptar: true };
    if (pendiente) return { aceptar: true, error: "Completa los decimales." };
    if (valor < minimo) return { aceptar: true, error: campo === "monto" ? "Mínimo $1.00." : mensajeRango };
    return { aceptar: true };
}

export function normalizarCerosIniciales(campo: CampoFinanciero, texto: string): string {
    if (evaluarCampoFormulario(campo, texto, false).error) return texto;
    return texto.replace(/^0+(?=\d)/, "");
}

export function procesarEntradaPrestamo(
    prestatario: string,
    monto: string,
    tasaAnual: string,
    meses: string
): ResultadoValidacion {

    const montoCentavos = leerValorFinanciero("monto", monto);
    const tasaAnualCentesimas = leerValorFinanciero("tasaAnual", tasaAnual);
    const plazo = leerValorFinanciero("meses", meses);
    const formatoMontoValido = !Number.isNaN(montoCentavos);
    const formatoTasaValido = !Number.isNaN(tasaAnualCentesimas);
    const formatoPlazoValido = !Number.isNaN(plazo);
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
        montoCentavos,
        tasaAnualCentesimas,
        meses: plazo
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
