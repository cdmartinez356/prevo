import { test } from "node:test";
import assert from "node:assert/strict";
import { esEnteroEnRango, PATRON_NOMBRE, obtenerErrorPrestamo, procesarEntradaPrestamo } from "../src/features/prestamos/validaciones.ts";

// Validación de nombres

test("Acepta nombres con tildes y espacios", () => {
    assert.equal(PATRON_NOMBRE.test("Carlos Martínez"), true);
});

test("Acepta nombres sin espacios", () => {
    assert.equal(PATRON_NOMBRE.test("Daniel"), true);
});

test("Rechaza nombres con números", () => {
    assert.equal(PATRON_NOMBRE.test("Carlos123"), false);
});

test("Rechaza nombres con caracteres especiales", () => {
    assert.equal(PATRON_NOMBRE.test("@Daniel"), false);
});

// Validación de números enteros

test("Acepta números enteros dentro del rango", () => {
    assert.equal(esEnteroEnRango(12, 1, 60), true);
});

test("Rechaza números superiores al máximo", () => {
    assert.equal(esEnteroEnRango(61, 1, 60), false);
});

test("Rechaza números decimales", () => {
    assert.equal(esEnteroEnRango(2.5, 1, 60), false);
});

test("Rechaza cadenas de texto", () => {
    assert.equal(esEnteroEnRango("12", 1, 60), false);
});

test("Rechaza números inferiores al mínimo", () => {
    assert.equal(esEnteroEnRango(0, 1, 60), false);
});

test("Acepta el límite inferior", () => {
    assert.equal(esEnteroEnRango(1, 1, 60), true);
});

test("Acepta el límite superior", () => {
    assert.equal(esEnteroEnRango(60, 1, 60), true);
});

// Validación de préstamos completos

const prestamoValido = {
    prestatario: "Carlos",
    montoCentavos: 50000,
    tasaAnualCentesimas: 1000,
    meses: 12
};

test("Acepta un préstamo válido", () => {
    assert.equal(obtenerErrorPrestamo(prestamoValido), "");
});

test("Rechaza nombres vacíos", () => {
    const prestamo = { ...prestamoValido, prestatario: "" };

    assert.equal(
        obtenerErrorPrestamo(prestamo),
        "El nombre es obligatorio."
    );
});

test("Rechaza nombres con números", () => {
    const prestamo = { ...prestamoValido, prestatario: "Carlos123" };

    assert.equal(
        obtenerErrorPrestamo(prestamo),
        "Usa solo letras y espacios en el nombre, hasta 30 caracteres."
    );
});

test("Rechaza montos negativos", () => {
    const prestamo = { ...prestamoValido, montoCentavos: -50000 };

    assert.equal(
        obtenerErrorPrestamo(prestamo),
        "El monto debe estar entre $1 y $100000."
    );
});

test("Rechaza intereses superiores al 100%", () => {
    const prestamo = { ...prestamoValido, tasaAnualCentesimas: 10001 };

    assert.equal(
        obtenerErrorPrestamo(prestamo),
        "El interés anual debe estar entre 0% y 100%."
    );
});

test("Rechaza plazos de cero meses", () => {
    const prestamo = { ...prestamoValido, meses: 0 };

    assert.equal(
        obtenerErrorPrestamo(prestamo),
        "El plazo debe estar entre 1 y 60 meses."
    );
});

// Procesamiento de entradas del formulario

test("Convierte correctamente decimales con punto y coma", () => {
    const resultadoPunto = procesarEntradaPrestamo(
        "Carlos", "125.50", "5.25", "12"
    );

    const resultadoComa = procesarEntradaPrestamo(
        "Carlos", "125,50", "5,25", "12"
    );

    assert.deepEqual(resultadoPunto, {
        valido: true,
        prestamo: {
            prestatario: "Carlos",
            montoCentavos: 12550,
            tasaAnualCentesimas: 525,
            meses: 12
        }
    });

    assert.deepEqual(resultadoComa, resultadoPunto);
});

test("Convierte números enteros y con un decimal", () => {
    const resultado = procesarEntradaPrestamo(
        "Carlos", "500", "5.5", "12"
    );

    assert.deepEqual(resultado, {
        valido: true,
        prestamo: {
            prestatario: "Carlos",
            montoCentavos: 50000,
            tasaAnualCentesimas: 550,
            meses: 12
        }
    });
});

test("Normaliza los espacios del nombre", () => {
    const resultado = procesarEntradaPrestamo(
        "  Carlos   Martínez  ", "500", "10", "12"
    );

    assert.equal(resultado.valido, true);
    assert.equal(resultado.prestamo.prestatario, "Carlos Martínez");
});

test("Rechaza montos con más de dos decimales", () => {
    const resultado = procesarEntradaPrestamo(
        "Carlos", "125.555", "10", "12"
    );

    assert.equal(resultado.valido, false);
});

test("Rechaza intereses con formatos incorrectos", () => {
    const resultado = procesarEntradaPrestamo(
        "Carlos", "500", "5,2.5", "12"
    );

    assert.equal(resultado.valido, false);
});

test("Rechaza plazos con decimales", () => {
    const resultado = procesarEntradaPrestamo(
        "Carlos", "500", "10", "2.5"
    );

    assert.equal(resultado.valido, false);
});

test("Valida el nombre normalizado y su límite de 30 caracteres", () => {
    for (const nombre of [" ", "Prueba2", "A".repeat(31), "<b>"]) {
        assert.equal(
            procesarEntradaPrestamo(nombre, "100", "12", "1").valido,
            false,
            JSON.stringify(nombre)
        );
    }

    assert.equal(
        procesarEntradaPrestamo("A".repeat(30), "100", "12", "1").valido,
        true
    );
});

test("Rechaza formatos decimales ambiguos en el monto y la tasa", () => {
    const formatosInvalidos = [
        "", "1.", "1,", "1,2.3", "1.2.3", "1,000", "1 000", "2e2", "-12", "10a"
    ];

    for (const valor of formatosInvalidos) {
        assert.equal(
            procesarEntradaPrestamo("Carlos", valor, "0", "1").valido,
            false,
            `Monto: ${JSON.stringify(valor)}`
        );
        assert.equal(
            procesarEntradaPrestamo("Carlos", "1", valor, "1").valido,
            false,
            `Tasa: ${JSON.stringify(valor)}`
        );
    }
});

test("Rechaza plazos vacíos, menores a un mes o escritos en notación científica", () => {
    for (const meses of ["", "0", "-1", "2e1"]) {
        assert.equal(
            procesarEntradaPrestamo("Carlos", "500", "10", meses).valido,
            false,
            JSON.stringify(meses)
        );
    }
});

test("Rechaza montos que exceden los límites por un centavo", () => {
    for (const monto of ["0.99", "100000.01"]) {
        assert.equal(
            procesarEntradaPrestamo("Carlos", monto, "0", "1").valido,
            false,
            monto
        );
    }
});

test("Identifica el campo inválido tanto por formato como por rango", () => {
    const casos = [
        { campo: "prestatario", entrada: ["Prueba2", "100", "12", "12"] },
        { campo: "monto", entrada: ["Carlos", "1.234", "12", "12"] },
        { campo: "monto", entrada: ["Carlos", "0.99", "12", "12"] },
        { campo: "tasaAnual", entrada: ["Carlos", "100", "12a", "12"] },
        { campo: "tasaAnual", entrada: ["Carlos", "100", "100.01", "12"] },
        { campo: "meses", entrada: ["Carlos", "100", "12", "1.5"] },
        { campo: "meses", entrada: ["Carlos", "100", "12", "61"] }
    ];

    for (const { campo, entrada } of casos) {
        const resultado = procesarEntradaPrestamo(...entrada);
        assert.equal(resultado.valido, false);
        assert.equal(resultado.campo, campo);
        assert.deepEqual(resultado.errores, [{ campo, error: resultado.error }]);
    }
});

test("Conserva la prioridad de formato y devuelve un mensaje por campo", () => {
    const resultado = procesarEntradaPrestamo("", "0.99", "12a", "61");

    assert.equal(resultado.valido, false);
    assert.equal(resultado.campo, "tasaAnual");
    assert.equal(resultado.error, "Interés inválido. Usa coma o punto y hasta dos decimales.");
    assert.deepEqual(
        resultado.errores.map(({ campo }) => campo),
        ["tasaAnual", "prestatario", "monto", "meses"]
    );
});

test("Acepta los límites permitidos", () => {
    const minimo = procesarEntradaPrestamo(
        "Carlos", "1", "0", "1"
    );

    const maximo = procesarEntradaPrestamo(
        "Carlos", "100000", "100", "60"
    );

    assert.equal(minimo.valido, true);
    assert.equal(maximo.valido, true);
});

test("Rechaza valores fuera de los límites permitidos", () => {
    const monto = procesarEntradaPrestamo(
        "Carlos", "100001", "10", "12"
    );

    const interes = procesarEntradaPrestamo(
        "Carlos", "500", "100.01", "12"
    );

    const plazo = procesarEntradaPrestamo(
        "Carlos", "500", "10", "61"
    );

    assert.equal(monto.valido, false);
    assert.equal(interes.valido, false);
    assert.equal(plazo.valido, false);
});
