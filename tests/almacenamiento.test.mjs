import { test } from "node:test";
import assert from "node:assert/strict";
import {
    cargarPrestamos, crearPrestamo, actualizarPrestamo, eliminarPrestamo, escucharCambiosPrestamos
} from "../src/features/prestamos/almacenamiento.ts";
import { calcularPrestamo } from "../src/features/prestamos/calculos.ts";


const CLAVE = "gestor-prestamos.loans.v1";

const registro = {
    borrower: "Carlos",
    amountCents: 50000,
    annualRateHundredths: 1000,
    months: 12
};

function simularAlmacenamiento(
    t,
    contenidoInicial = null,
    opciones = {}
) {
    let contenido = contenidoInicial;
    let escrituras = 0;

    const original = Object.getOwnPropertyDescriptor(
        globalThis, "localStorage"
    );

    Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        value: {
            getItem(clave) {
                assert.equal(clave, CLAVE);

                if (opciones.fallarLectura) {
                    throw new Error("Error de lectura");
                }

                return contenido;
            },

            setItem(clave, valor) {
                assert.equal(clave, CLAVE);
                escrituras++;

                if (opciones.fallarEscritura) {
                    throw new Error("Error de escritura");
                }

                contenido = valor;
            }
        }
    });

    t.after(() => {
        if (original) {
            Object.defineProperty(
                globalThis, "localStorage", original
            );
        } else {
            delete globalThis.localStorage;
        }
    });

    return {
        obtenerContenido: () => contenido,
        obtenerEscrituras: () => escrituras
    };
}

test("Devuelve una lista vacía cuando no hay préstamos", (t) => {
    const storage = simularAlmacenamiento(t);

    assert.deepEqual(cargarPrestamos(), []);
    assert.equal(storage.obtenerEscrituras(), 0);
});

test("Recupera préstamos en el formato de Prevo", (t) => {
    const contenido = JSON.stringify([
        { ...registro, id: "id-1" }
    ]);

    const storage = simularAlmacenamiento(t, contenido);

    assert.deepEqual(cargarPrestamos(), [{
        prestatario: "Carlos",
        montoCentavos: 50000,
        tasaAnualCentesimas: 1000,
        meses: 12,
        id: "id-1"
    }]);

    assert.equal(storage.obtenerEscrituras(), 0);
});

test("Conserva datos con JSON incorrecto", (t) => {
    const contenido = "{incorrecto";
    const storage = simularAlmacenamiento(t, contenido);

    assert.throws(() => cargarPrestamos());

    assert.equal(storage.obtenerContenido(), contenido);
    assert.equal(storage.obtenerEscrituras(), 0);
});

test("Rechaza registros almacenados inválidos", (t) => {
    const contenido = JSON.stringify([
        { ...registro, amountCents: -500 }
    ]);

    const storage = simularAlmacenamiento(t, contenido);

    assert.throws(() => cargarPrestamos());
    assert.equal(storage.obtenerContenido(), contenido);
    assert.equal(storage.obtenerEscrituras(), 0);
});

test("Repara IDs ausentes y duplicados sin alterar el orden", (t) => {
    const registros = [
        { ...registro },
        { ...registro, borrower: "Daniel", id: "existente" },
        { ...registro, borrower: "Ana", id: "existente" }
    ];

    const storage = simularAlmacenamiento(t, JSON.stringify(registros));
    const prestamos = cargarPrestamos();

    assert.deepEqual(
        prestamos.map(prestamo => prestamo.prestatario),
        ["Carlos", "Daniel", "Ana"]
    );

    assert.equal(prestamos[1].id, "existente");
    assert.equal(new Set(prestamos.map(p => p.id)).size, 3);
    assert.ok(prestamos.every(prestamo => prestamo.id));
    assert.deepEqual(
        JSON.parse(storage.obtenerContenido()),
        registros.map((original, indice) => ({
            ...original,
            id: prestamos[indice].id
        }))
    );
    assert.equal(storage.obtenerEscrituras(), 1);

    assert.deepEqual(cargarPrestamos(), prestamos);
    assert.equal(storage.obtenerEscrituras(), 1);
});

test("Conserva los datos si falla la escritura", (t) => {
    const contenido = JSON.stringify([registro]);

    const storage = simularAlmacenamiento(t, contenido, {
        fallarEscritura: true
    });

    assert.throws(() => cargarPrestamos(), /Error de escritura/);
    assert.equal(storage.obtenerContenido(), contenido);
});

test("No escribe datos cuando falla la lectura", (t) => {
    const storage = simularAlmacenamiento(t, null, {
        fallarLectura: true
    });

    assert.throws(() => cargarPrestamos(), /Error de lectura/);
    assert.equal(storage.obtenerEscrituras(), 0);
});

// Operaciones CRUD

const datosValidos = {
    prestatario: "Carlos",
    montoCentavos: 50000,
    tasaAnualCentesimas: 1000,
    meses: 12
};

test("Recarga cambios externos de préstamos sin escribir ni duplicar el listener", (t) => {
    const storage = simularAlmacenamiento(t);
    const ventana = new EventTarget();
    const original = Object.getOwnPropertyDescriptor(globalThis, "window");
    Object.defineProperty(globalThis, "window", { configurable: true, value: ventana });
    t.after(() => {
        if (original) {
            Object.defineProperty(globalThis, "window", original);
        } else {
            delete globalThis.window;
        }
    });

    function emitirCambio(key, storageArea = localStorage) {
        ventana.dispatchEvent(Object.assign(new Event("storage"), { key, storageArea }));
    }

    const lecturas = [];
    const actualizar = () => lecturas.push(cargarPrestamos());
    escucharCambiosPrestamos(actualizar)();
    const dejarDeEscuchar = escucharCambiosPrestamos(actualizar);

    const creados = crearPrestamo(datosValidos);
    emitirCambio("otra-clave");
    emitirCambio(CLAVE, {});
    assert.deepEqual(lecturas, []);
    emitirCambio(CLAVE);
    assert.deepEqual(lecturas, [creados]);
    assert.equal(storage.obtenerEscrituras(), 1);

    const actualizados = actualizarPrestamo(creados[0].id, { ...datosValidos, meses: 6 });
    emitirCambio(CLAVE);
    const eliminados = eliminarPrestamo(creados[0].id);
    emitirCambio(CLAVE);
    emitirCambio(null);
    assert.deepEqual(lecturas, [creados, actualizados, eliminados, []]);
    assert.equal(storage.obtenerEscrituras(), 3);

    dejarDeEscuchar();
    emitirCambio(CLAVE);
    assert.equal(lecturas.length, 4);
});

test("Una edición desactualizada no puede recuperar un préstamo borrado desde otra pestaña", (t) => {
    const storage = simularAlmacenamiento(t, JSON.stringify([
        { ...registro, id: "editado" },
        { ...registro, id: "restante" }
    ]));
    const [borrador] = cargarPrestamos();
    const restantes = eliminarPrestamo(borrador.id);

    assert.throws(() => actualizarPrestamo(borrador.id, { ...borrador, meses: 6 }), /no existe/);
    assert.deepEqual(cargarPrestamos(), restantes);
    assert.equal(storage.obtenerEscrituras(), 1);
});

test("Protege los datos ilegibles durante la carga y las operaciones CRUD", async (t) => {
    for (const contenido of ["{", "null", "{}", "[null]", '[{"borrower":"Prueba"}]']) {
        await t.test(contenido, (subprueba) => {
            const storage = simularAlmacenamiento(subprueba, contenido);

            assert.throws(() => cargarPrestamos());
            assert.throws(() => crearPrestamo(datosValidos));
            assert.throws(() => actualizarPrestamo("id-1", datosValidos));
            assert.throws(() => eliminarPrestamo("id-1"));
            assert.equal(storage.obtenerContenido(), contenido);
            assert.equal(storage.obtenerEscrituras(), 0);
        });
    }
});

test("Crea préstamos con identificadores diferentes", (t) => {
    simularAlmacenamiento(t);

    const primero = crearPrestamo(datosValidos);
    const segundo = crearPrestamo(datosValidos);

    assert.equal(segundo.length, 2);
    assert.notEqual(primero[0].id, segundo[1].id);
    assert.deepEqual(cargarPrestamos(), segundo);
});

test("Genera otro identificador si ocurre una colisión", (t) => {
    simularAlmacenamiento(t, JSON.stringify([
        { ...registro, id: "1-2" }
    ]));

    let intentos = 0;

    t.mock.method(crypto, "getRandomValues", arreglo => {
        arreglo.set(intentos++ === 0 ? [1, 2] : [3, 4]);
        return arreglo;
    });

    const prestamos = crearPrestamo({ ...datosValidos, id: "1-2" });

    assert.equal(prestamos[0].id, "1-2");
    assert.equal(prestamos[1].id, "3-4");
    assert.equal(intentos, 2);
    assert.deepEqual(cargarPrestamos(), prestamos);
});

test("Actualiza el préstamo correcto conservando su ID y orden", (t) => {
    simularAlmacenamiento(t, JSON.stringify([
        { ...registro, id: "id-1" },
        { ...registro, id: "id-2" }
    ]));

    const cambios = {
        ...datosValidos,
        prestatario: "Ana",
        montoCentavos: 15000,
        tasaAnualCentesimas: 1200,
        meses: 6
    };
    const prestamos = actualizarPrestamo("id-2", { ...cambios, id: "id-1" });

    const guardados = cargarPrestamos();
    assert.deepEqual(guardados, prestamos);
    assert.deepEqual(guardados, [
        { ...datosValidos, id: "id-1" },
        { ...cambios, id: "id-2" }
    ]);
    assert.deepEqual(calcularPrestamo(guardados[1]), {
        totalCentavos: 15900,
        cuotaCentavos: 2650,
        mesesConCentavoExtra: 0
    });
});

test("Elimina únicamente el préstamo seleccionado", (t) => {
    const storage = simularAlmacenamiento(t, JSON.stringify([
        { ...registro, id: "id-1" },
        { ...registro, id: "id-2" }
    ]));

    const prestamos = eliminarPrestamo("id-1");

    assert.equal(prestamos.length, 1);
    assert.equal(prestamos[0].id, "id-2");
    assert.deepEqual(cargarPrestamos(), prestamos);
    assert.throws(() => eliminarPrestamo("id-1"));

    assert.deepEqual(eliminarPrestamo("id-2"), []);
    assert.equal(storage.obtenerContenido(), "[]");
    assert.deepEqual(cargarPrestamos(), []);
});

test("Rechaza operaciones inválidas sin modificar los datos", (t) => {
    const contenido = JSON.stringify([
        { ...registro, id: "id-1" }
    ]);

    const storage = simularAlmacenamiento(t, contenido);

    assert.throws(() => crearPrestamo({
        ...datosValidos,
        montoCentavos: -500
    }));

    assert.throws(() => actualizarPrestamo("id-1", {
        ...datosValidos,
        meses: 0
    }));

    assert.throws(() => actualizarPrestamo("inexistente", datosValidos));
    assert.throws(() => eliminarPrestamo("inexistente"));

    assert.equal(storage.obtenerContenido(), contenido);
    assert.equal(storage.obtenerEscrituras(), 0);
});

test("Conserva los datos si falla una operación de escritura", (t) => {
    const contenido = JSON.stringify([
        { ...registro, id: "id-1" },
        { ...registro, borrower: "Daniel" }
    ]);

    const storage = simularAlmacenamiento(t, contenido, {
        fallarEscritura: true
    });

    for (const operacion of [
        cargarPrestamos,
        () => crearPrestamo(datosValidos),
        () => actualizarPrestamo("id-1", datosValidos),
        () => eliminarPrestamo("id-1")
    ]) {
        assert.throws(operacion, /Error de escritura/);
        assert.equal(storage.obtenerContenido(), contenido);
    }
});

test("Impide modificaciones cuando falla la lectura", (t) => {
    const storage = simularAlmacenamiento(t, null, {
        fallarLectura: true
    });

    assert.throws(() => crearPrestamo(datosValidos));

    assert.throws(() => actualizarPrestamo("id-1", datosValidos));

    assert.throws(() => eliminarPrestamo("id-1"));

    assert.equal(storage.obtenerEscrituras(), 0);
});

test("Repara identificadores y crea préstamos en una sola escritura", (t) => {
    const storage = simularAlmacenamiento(
        t,
        JSON.stringify([registro])
    );

    const prestamos = crearPrestamo(datosValidos);

    assert.equal(prestamos.length, 2);
    assert.equal(storage.obtenerEscrituras(), 1);
    assert.deepEqual(cargarPrestamos(), prestamos);
    assert.equal(storage.obtenerEscrituras(), 1);
});
