export interface DatosPrestamo {
    prestatario: string;
    montoCentavos: number;
    tasaAnualCentesimas: number;
    meses: number;
}

export interface Prestamo extends DatosPrestamo {
    id: string;
}

export interface ResultadoPrestamo {
    totalCentavos: number;
    cuotaCentavos: number;
    mesesConCentavoExtra: number;
}

export type ResultadoValidacion =
    | { valido: true; prestamo: DatosPrestamo }
    | { valido: false; error: string };