import { test } from "node:test";
import assert from "node:assert/strict";
import { formatearMoneda } from "../src/features/prestamos/formato.ts";

test("Formatea centavos como dólares con dos decimales", () => {
    assert.equal(formatearMoneda(0), "$0.00");
    assert.equal(formatearMoneda(1), "$0.01");
    assert.equal(formatearMoneda(1201), "$12.01");
    assert.equal(formatearMoneda(175000), "$1,750.00");
});

test("Conserva el signo de montos negativos", () => {
    assert.equal(formatearMoneda(-100), "-$1.00");
});
