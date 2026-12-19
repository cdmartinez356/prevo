import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularPrestamo } from "../src/features/prestamos/calculos.ts";
import { procesarEntradaPrestamo } from "../src/features/prestamos/validaciones.ts";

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

test("Prorratea el interés anual en un plazo de seis meses", () => {
    const entrada = procesarEntradaPrestamo("Carlos", "1000", "12", "6");
    assert.equal(entrada.valido, true);

    assert.deepEqual(calcularPrestamo(entrada.prestamo), {
        totalCentavos: 106000,
        cuotaCentavos: 17666,
        mesesConCentavoExtra: 4
    });
});

test("Calcula el total con el monto, la tasa y el plazo máximos", () => {
    const entrada = procesarEntradaPrestamo("Carlos", "100000", "100", "60");
    assert.equal(entrada.valido, true);

    assert.equal(calcularPrestamo(entrada.prestamo).totalCentavos, 60000000);
});

test("Distribuye los centavos exactos para cada plazo permitido", () => {
    for (let meses = 1; meses <= 60; meses++) {
        const resultado = calcularPrestamo({
            prestatario: "Carlos",
            montoCentavos: 100,
            tasaAnualCentesimas: 0,
            meses
        });

        assert.equal(resultado.totalCentavos, 100);
        assert.equal(
            resultado.cuotaCentavos * meses + resultado.mesesConCentavoExtra,
            resultado.totalCentavos,
            `${meses} meses`
        );
        assert.ok(
            resultado.mesesConCentavoExtra >= 0 &&
            resultado.mesesConCentavoExtra < meses,
            `${meses} meses`
        );
    }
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
