import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularPrestamo } from "../src/features/prestamos/calculos.ts";

test("Calcula correctamente el interés anual simple", () => {
    const prestamo = {
        prestatario: "Carlos",
        montoCentavos: 50000,
        tasaAnualCentesimas: 1000,
        meses: 12
    };

    const resultado = calcularPrestamo(prestamo);

    assert.deepEqual(resultado, {
        totalCentavos: 55000,
        cuotaCentavos: 4583,
        mesesConCentavoExtra: 4
    });
});

test("Redondea correctamente medio centavo de interés", () => {
    const prestamo = {
        prestatario: "Carlos",
        montoCentavos: 1200,
        tasaAnualCentesimas: 50,
        meses: 1
    };

    const resultado = calcularPrestamo(prestamo);

    assert.equal(resultado.totalCentavos, 1201);
});

test("La suma de las cuotas coincide con el total", () => {
    const prestamo = {
        prestatario: "Carlos",
        montoCentavos: 10000,
        tasaAnualCentesimas: 0,
        meses: 3
    };

    const resultado = calcularPrestamo(prestamo);

    const sumaCuotas =
        resultado.cuotaCentavos * prestamo.meses +
        resultado.mesesConCentavoExtra;

    assert.equal(sumaCuotas, resultado.totalCentavos);
});