import type { DatosFinancierosPrestamo, ResultadoPrestamo } from "./tipos";

export function calcularPrestamo(
    prestamo: DatosFinancierosPrestamo
): ResultadoPrestamo {

    const interesCentavos = Math.round(
        prestamo.montoCentavos *
        prestamo.tasaAnualCentesimas *
        prestamo.meses / (10000 * 12)
    );

    const totalCentavos = prestamo.montoCentavos + interesCentavos;

    const cuotaCentavos = Math.floor(
        totalCentavos / prestamo.meses
    );

    const mesesConCentavoExtra = totalCentavos % prestamo.meses;

    return {
        totalCentavos,
        cuotaCentavos,
        mesesConCentavoExtra
    };
}
