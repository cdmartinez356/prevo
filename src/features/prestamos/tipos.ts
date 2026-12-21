export interface DatosFinancierosPrestamo {
    montoCentavos: number;
    tasaAnualCentesimas: number;
    meses: number;
}

export interface DatosPrestamo extends DatosFinancierosPrestamo {
    prestatario: string;
}

export interface Prestamo extends DatosPrestamo {
    id: string;
}

export interface ResultadoPrestamo {
    totalCentavos: number;
    cuotaCentavos: number;
    mesesConCentavoExtra: number;
}

export type CampoPrestamo = "prestatario" | "monto" | "tasaAnual" | "meses";

export interface ErrorCampoPrestamo {
    campo: CampoPrestamo;
    error: string;
}

export type ResultadoValidacion =
    | { valido: true; prestamo: DatosPrestamo }
    | ({ valido: false; errores: ErrorCampoPrestamo[] } & ErrorCampoPrestamo);
