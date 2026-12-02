import test from "node:test";
import assert from "node:assert/strict";
import { parseLoanInput } from "../js/validation.js";
import { calculateLoan } from "../js/loans.js";
import { loadLoans, saveLoan } from "../js/storage.js";

test("comma and point inputs produce identical integer values", function () {
    const comma = parseLoanInput("  Prueba   Álvarez  ", "12,5", "0,25", "12");
    const point = parseLoanInput("Prueba Álvarez", "12.50", "0.25", "12");
    assert.deepEqual(comma, point);
    assert.equal(comma.error, "");
    assert.deepEqual(comma.loan, {
        borrower: "Prueba Álvarez", amountCents: 1250, annualRateHundredths: 25, months: 12
    });
});

test("malformed decimals are rejected without changing their meaning", function () {
    for (const value of ["", "1.", "1,", "1,2.3", "1.2.3", "1,000", "1 000", "2e2", "-12", "10a"]) {
        assert.ok(parseLoanInput("Prueba", value, "0", "1").error, value);
        assert.ok(parseLoanInput("Prueba", "1", value, "1").error, value);
    }
});

test("borrower and term validation", function () {
    for (const name of [" ", "Prueba2", "A".repeat(31), "<b>"]) {
        assert.ok(parseLoanInput(name, "100", "12", "1").error);
    }
    assert.equal(parseLoanInput("A".repeat(30), "100", "12", "1").error, "");
    for (const months of ["", "0", "61", "1.5", "-1", "2e1"]) {
        assert.ok(parseLoanInput("Prueba", "100", "12", months).error);
    }
});

test("amount, annual rate and term boundaries", function () {
    assert.equal(parseLoanInput("Prueba", "1", "0", "1").error, "");
    const maximum = parseLoanInput("Prueba", "100000", "100", "60");
    assert.equal(maximum.error, "");
    assert.equal(calculateLoan(maximum.loan).totalCents, 60000000);
    assert.ok(parseLoanInput("Prueba", "0.99", "0", "1").error);
    assert.ok(parseLoanInput("Prueba", "100000.01", "0", "1").error);
    assert.ok(parseLoanInput("Prueba", "100", "100.01", "1").error);
});

test("simple annual interest uses the term in months", function () {
    const { loan } = parseLoanInput("Prueba", "1000", "12", "6");
    assert.deepEqual(calculateLoan(loan), {
        totalCents: 106000, installmentCents: 17666, extraCentMonths: 4
    });
});

test("half a cent rounds up once", function () {
    const { loan } = parseLoanInput("Prueba", "1", "6", "1");
    assert.equal(calculateLoan(loan).totalCents, 101);
});

test("installments always add up to the rounded total", function () {
    for (let months = 1; months <= 60; months++) {
        const { loan } = parseLoanInput("Prueba", "1", "0", String(months));
        const result = calculateLoan(loan);
        assert.equal(result.totalCents, 100);
        assert.equal(result.installmentCents * months + result.extraCentMonths, 100);
        assert.ok(result.extraCentMonths >= 0 && result.extraCentMonths < months);
    }
});

test("storage restores records and preserves data on failure", function () {
    // Stand in for the browser's storage, so tests only touch fictional data.
    const saved = new Map();
    const storage = {
        getItem(key) { return saved.get(key) ?? null; },
        setItem(key, value) { saved.set(key, value); }
    };
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
    assert.deepEqual(loadLoans(), []);
    const first = parseLoanInput("Prueba Uno", "100", "0", "3").loan;
    const second = parseLoanInput("Prueba Dos", "12,50", "12.5", "12").loan;
    saveLoan(first);
    saveLoan(second);
    assert.deepEqual(loadLoans(), [first, second]);

    const key = Array.from(saved.keys())[0];
    for (const invalid of ["{", "null", "{}", "[null]", '[{"borrower":"Prueba"}]']) {
        saved.set(key, invalid);
        assert.throws(loadLoans);
        assert.throws(() => saveLoan(first));
        assert.equal(saved.get(key), invalid);
    }

    saved.set(key, JSON.stringify([first]));
    storage.setItem = function () { throw new Error("Storage full"); };
    assert.throws(() => saveLoan(second));
    assert.deepEqual(loadLoans(), [first]);
});
