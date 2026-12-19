import type { DatosPrestamo, Prestamo } from "./tipos";
import { obtenerErrorPrestamo } from "./validaciones.ts";

const CLAVE_ALMACENAMIENTO = "gestor-prestamos.loans.v1";

interface RegistroAlmacenado {
    borrower: string;
    amountCents: number;
    annualRateHundredths: number;
    months: number;
    id: string;
}

function convertirParaGuardar(
    prestamo: Prestamo
): RegistroAlmacenado {
    return {
        borrower: prestamo.prestatario,
        amountCents: prestamo.montoCentavos,
        annualRateHundredths: prestamo.tasaAnualCentesimas,
        months: prestamo.meses,
        id: prestamo.id
    };
}

interface RegistroLeido {
    datos: DatosPrestamo;
    id: unknown;
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
    return (
        typeof valor === "object" &&
        valor !== null &&
        !Array.isArray(valor)
    );
}

function esDatosPrestamo(valor: unknown): valor is DatosPrestamo {
    return obtenerErrorPrestamo(valor) === "";
}

function convertirDesdeAlmacenamiento(
    registro: unknown
): RegistroLeido {

    if (!esObjeto(registro)) {
        throw new Error("Registro almacenado inválido.");
    }

    const datos = {
        prestatario: registro.borrower,
        montoCentavos: registro.amountCents,
        tasaAnualCentesimas: registro.annualRateHundredths,
        meses: registro.months
    };

    if (!esDatosPrestamo(datos)) {
        throw new Error("Datos del préstamo almacenado inválidos.");
    }

    return {
        datos,
        id: registro.id
    };
}

function leerRegistros(): RegistroLeido[] {
    const contenido = localStorage.getItem(CLAVE_ALMACENAMIENTO);

    if (contenido === null) {
        return [];
    }

    const registros: unknown = JSON.parse(contenido);

    if (!Array.isArray(registros)) {
        throw new Error("Formato de almacenamiento inválido.");
    }

    return registros.map(convertirDesdeAlmacenamiento);
}

function generarId(idsReservados: Set<string>): string {
    let id: string;

    do {
        id = crypto.getRandomValues(new Uint32Array(2)).join("-");
    } while (idsReservados.has(id));

    return id;
}

function prepararPrestamos(): {
    prestamos: Prestamo[];
    idsModificados: boolean;
} {
    const registros = leerRegistros();

    const idsReservados = new Set<string>();
    const idsUtilizados = new Set<string>();
    const prestamos: Prestamo[] = [];

    let idsModificados = false;

    for (const registro of registros) {
        if (typeof registro.id === "string" && registro.id.trim()) {
            idsReservados.add(registro.id);
        }
    }

    for (const registro of registros) {
        let id: string;

        if (
            typeof registro.id === "string" &&
            registro.id.trim() &&
            !idsUtilizados.has(registro.id)
        ) {
            id = registro.id;
        } else {
            id = generarId(idsReservados);
            idsModificados = true;
        }

        idsReservados.add(id);
        idsUtilizados.add(id);

        prestamos.push({
            ...registro.datos,
            id
        });
    }

    return { prestamos, idsModificados };
}

function guardarPrestamos(prestamos: Prestamo[]): Prestamo[] {
    const registros = prestamos.map(convertirParaGuardar);

    localStorage.setItem(
        CLAVE_ALMACENAMIENTO,
        JSON.stringify(registros)
    );

    return prestamos;
}

export function cargarPrestamos(): Prestamo[] {
    const { prestamos, idsModificados } = prepararPrestamos();

    if (idsModificados) {
        guardarPrestamos(prestamos);
    }

    return prestamos;
}

export function escucharCambiosPrestamos(actualizar: () => void): () => void {
    function manejarCambio(evento: StorageEvent) {
        if (
            (evento.key === CLAVE_ALMACENAMIENTO || evento.key === null) &&
            evento.storageArea === localStorage
        ) {
            actualizar();
        }
    }

    window.addEventListener("storage", manejarCambio);
    return () => window.removeEventListener("storage", manejarCambio);
}

function validarDatosPrestamo(datos: DatosPrestamo): void {
    const error = obtenerErrorPrestamo(datos);

    if (error) {
        throw new Error(error);
    }
}

function buscarIndicePrestamo(
    prestamos: Prestamo[],
    id: string
): number {
    const indice = prestamos.findIndex(
        prestamo => prestamo.id === id
    );

    if (indice === -1) {
        throw new Error("El préstamo no existe.");
    }

    return indice;
}

export function crearPrestamo(
    datos: DatosPrestamo
): Prestamo[] {
    validarDatosPrestamo(datos);

    const { prestamos } = prepararPrestamos();

    const ids = new Set(prestamos.map(prestamo => prestamo.id));

    const nuevoPrestamo: Prestamo = {
        ...datos,
        id: generarId(ids)
    };

    prestamos.push(nuevoPrestamo);

    return guardarPrestamos(prestamos);
}

export function actualizarPrestamo(
    id: string,
    cambios: DatosPrestamo
): Prestamo[] {
    validarDatosPrestamo(cambios);

    const { prestamos } = prepararPrestamos();

    const indice = buscarIndicePrestamo(prestamos, id);

    prestamos[indice] = {
        ...cambios,
        id
    };

    return guardarPrestamos(prestamos);
}

export function eliminarPrestamo(id: string): Prestamo[] {
    const { prestamos } = prepararPrestamos();

    const indice = buscarIndicePrestamo(prestamos, id);

    prestamos.splice(indice, 1);

    return guardarPrestamos(prestamos);
}
