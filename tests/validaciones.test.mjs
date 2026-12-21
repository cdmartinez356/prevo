import { test } from "node:test";
import assert from "node:assert/strict";
import { esEnteroEnRango, evaluarCampoFormulario, normalizarCerosIniciales, obtenerDatosFinancieros, PATRON_NOMBRE, obtenerErrorPrestamo, procesarEntradaPrestamo } from "../src/features/prestamos/validaciones.ts";
import { calcularPrestamo } from "../src/features/prestamos/calculos.ts";

test("Quita ceros iniciales de valores financieros válidos al salir del campo", () => {
    for (const [campo, entrada, esperado] of [
        ["monto", "01", "1"],
        ["monto", "00025", "25"],
        ["monto", "00025.50", "25.50"],
        ["monto", "00025,50", "25,50"],
        ["tasaAnual", "00.50", "0.50"],
        ["tasaAnual", "00,50", "0,50"],
        ["tasaAnual", "00", "0"],
        ["meses", "012", "12"]
    ]) {
        assert.equal(normalizarCerosIniciales(campo, entrada), esperado);
    }
});

test("Conserva vacíos, formatos incompletos y valores fuera del rango al normalizar", () => {
    for (const [campo, entrada] of [
        ["monto", ""], ["monto", "00.50"], ["monto", "00025,"], ["monto", "0100001"],
        ["tasaAnual", "0100,01"], ["tasaAnual", "00.123"], ["meses", "000"], ["meses", "061"], ["meses", "01,5"]
    ]) {
        assert.equal(normalizarCerosIniciales(campo, entrada), entrada);
    }
});

test("Distingue nombres en edición, nombres válidos e intentos rechazados", () => {
    for (const nombre of ["María López", "José Martínez", "Carlos Daniel Martínez", "Ñuñoa", "A".repeat(30)]) {
        assert.equal(evaluarCampoFormulario("prestatario", nombre, false).error, undefined, nombre);
    }
    for (const nombre of ["", "   "]) {
        assert.equal(evaluarCampoFormulario("prestatario", nombre, true).error, undefined);
        assert.equal(evaluarCampoFormulario("prestatario", nombre, false).error, "Ingresa un nombre.");
    }
    for (const nombre of ["Carlos2", "María@"]) {
        assert.deepEqual(evaluarCampoFormulario("prestatario", nombre, true), {
            aceptar: false, error: "Solo letras y espacios."
        });
    }
    assert.deepEqual(evaluarCampoFormulario("prestatario", "A".repeat(31), true), {
        aceptar: false, error: "Máximo 30 caracteres."
    });
});

test("Previene formatos de monto inválidos y distingue valores parciales y límites", () => {
    for (const monto of ["1", "1.00", "100", "100.50", "100,50", "100000", "100000.00"]) {
        assert.equal(evaluarCampoFormulario("monto", monto, false).error, undefined, monto);
    }
    for (const monto of ["0", "0.99", "", "12.", "12,"]) {
        assert.deepEqual(evaluarCampoFormulario("monto", monto, true), { aceptar: true }, monto);
        assert.ok(evaluarCampoFormulario("monto", monto, false).error, monto);
    }
    const rechazados = {
        "999999999999": "Máximo $100,000.",
        "12.345": "Máximo 2 decimales.",
        "12..5": "Usa un solo separador.",
        "12,5.2": "Usa un solo separador.",
        "-10": "Usa solo números.",
        "+10": "Usa solo números.",
        "1e5": "Usa solo números.",
        abc: "Usa solo números.",
        "12abc34": "Usa solo números."
    };
    for (const [monto, error] of Object.entries(rechazados)) {
        assert.deepEqual(evaluarCampoFormulario("monto", monto, true), { aceptar: false, error }, monto);
    }
    assert.deepEqual(evaluarCampoFormulario("monto", "100000.01", true), {
        aceptar: true, error: "Máximo $100,000."
    });
});

test("Verifica en tiempo real los rangos y formatos de interés anual y plazo", () => {
    for (const interes of ["0", "0.01", "12.50", "12,50", "99.99", "100", "100.00"]) {
        assert.equal(evaluarCampoFormulario("tasaAnual", interes, false).error, undefined, interes);
    }
    for (const interes of ["100.01", "120"]) {
        assert.equal(evaluarCampoFormulario("tasaAnual", interes, true).error, "Entre 0 y 100 %.");
    }
    for (const interes of ["33xd", "-1"]) assert.equal(evaluarCampoFormulario("tasaAnual", interes, true).aceptar, false);
    assert.equal(evaluarCampoFormulario("tasaAnual", "", false).error, "Ingresa el interés.");

    for (const plazo of ["1", "12", "60"]) {
        assert.equal(evaluarCampoFormulario("meses", plazo, false).error, undefined, plazo);
    }
    assert.equal(evaluarCampoFormulario("meses", "0", true).error, undefined);
    for (const plazo of ["0", "61", "999"]) {
        assert.equal(evaluarCampoFormulario("meses", plazo, false).error, "Entre 1 y 60 meses.");
    }
    for (const plazo of ["1.5", "1,5", "xd", "-5", "+5", "1e2"]) {
        assert.deepEqual(evaluarCampoFormulario("meses", plazo, true), {
            aceptar: false, error: "Solo números enteros."
        });
    }
    assert.equal(evaluarCampoFormulario("meses", "", false).error, "Ingresa un plazo.");
});

test("Calcula el resumen con datos financieros válidos aunque el nombre impida guardar", () => {
    const datos = obtenerDatosFinancieros("100,01", "0", "12");
    assert.deepEqual(datos, { montoCentavos: 10001, tasaAnualCentesimas: 0, meses: 12 });
    assert.equal(procesarEntradaPrestamo("", "100,01", "0", "12").valido, false);
    assert.deepEqual(calcularPrestamo(datos), {
        totalCentavos: 10001, cuotaCentavos: 833, mesesConCentavoExtra: 5
    });
    for (const campos of [["100,", "0", "12"], ["1", "100.01", "1"], ["1", "0", "61"]]) {
        assert.equal(obtenerDatosFinancieros(...campos), null);
    }
});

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
