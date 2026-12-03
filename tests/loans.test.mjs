import test from "node:test";
import assert from "node:assert/strict";
import { parseLoanInput } from "../js/validation.js";
import { calculateLoan } from "../js/loans.js";
import { loadLoans, saveLoan, updateLoan, deleteLoan } from "../js/storage.js";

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

const STORAGE_KEY = "gestor-prestamos.loans.v1";
const first = parseLoanInput("Prueba Uno", "100", "0", "3").loan;
const second = parseLoanInput("Prueba Dos", "12,50", "12.5", "12").loan;

function useTestStorage() {
    const saved = new Map();
    const storage = {
        getItem(key) { return saved.get(key) ?? null; },
        setItem(key, value) { saved.set(key, value); }
    };
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
    return storage;
}

test("storage restores records and preserves unreadable data", function () {
    const storage = useTestStorage();
    assert.deepEqual(loadLoans(), []);
    saveLoan(first);
    const saved = saveLoan(second);
    assert.deepEqual(loadLoans(), saved);
    assert.equal(saved.length, 2);

    for (const invalid of ["{", "null", "{}", "[null]", '[{"borrower":"Prueba"}]']) {
        storage.setItem(STORAGE_KEY, invalid);
        assert.throws(loadLoans);
        assert.throws(() => saveLoan(first));
        assert.throws(() => updateLoan(saved[0].id, first));
        assert.throws(() => deleteLoan(saved[1].id));
        assert.equal(storage.getItem(STORAGE_KEY), invalid);
    }
});

test("identical loans get distinct persistent IDs, even after a generated collision", function (t) {
    useTestStorage();
    let calls = 0;
    t.mock.method(crypto, "getRandomValues", function (numbers) {
        calls++;
        numbers[0] = calls <= 2 ? 1 : 2;
        return numbers;
    });
    const [original] = saveLoan(first);
    const loans = saveLoan({ ...first, id: original.id });
    assert.equal(calls, 3);
    assert.equal(loans[0].id, original.id);
    assert.notEqual(loans[1].id, original.id);
    assert.deepEqual(loadLoans(), loans);
});

test("migration preserves old records, valid IDs and row order and only writes once", function () {
    const storage = useTestStorage();
    const records = [first, { ...second, id: "existing" }, { ...first, id: "existing" }];
    storage.setItem(STORAGE_KEY, JSON.stringify(records));

    const loans = loadLoans();
    assert.equal(loans[1].id, "existing");
    assert.equal(new Set(loans.map(loan => loan.id)).size, 3);
    loans.forEach(function (loan, index) {
        assert.ok(loan.id);
        assert.deepEqual(loan, { ...records[index], id: loan.id });
    });
    assert.deepEqual(JSON.parse(storage.getItem(STORAGE_KEY)), loans);
    storage.setItem = function () { assert.fail("A second read should not write"); };
    assert.deepEqual(loadLoans(), loans);
});

test("editing targets the ID, keeps row order and recalculates from the saved inputs", function () {
    useTestStorage();
    saveLoan(first);
    const [original, other] = saveLoan(first);
    const changes = parseLoanInput("Prueba Tres", "150,00", "12", "6").loan;
    updateLoan(original.id, { ...changes, id: other.id });

    const loans = loadLoans();
    assert.deepEqual(loans, [{ ...changes, id: original.id }, other]);
    assert.deepEqual(calculateLoan(loans[0]), {
        totalCents: 15900, installmentCents: 2650, extraCentMonths: 0
    });
});

test("deletion removes only the selected loan and persists the empty list", function () {
    useTestStorage();
    saveLoan(first);
    const [original, other] = saveLoan(first);
    assert.deepEqual(deleteLoan(other.id), [original]);
    assert.deepEqual(loadLoans(), [original]);
    assert.throws(() => deleteLoan(other.id));
    deleteLoan(original.id);
    assert.deepEqual(loadLoans(), []);
});

test("invalid changes and unknown IDs leave stored data unchanged", function () {
    const storage = useTestStorage();
    const [original] = saveLoan(first);
    const before = storage.getItem(STORAGE_KEY);
    const invalid = { ...first, months: 0 };
    assert.throws(() => updateLoan(original.id, invalid));
    assert.throws(() => saveLoan(invalid));
    assert.throws(() => updateLoan("missing", second));
    assert.throws(() => deleteLoan("missing"));
    assert.equal(storage.getItem(STORAGE_KEY), before);
});

test("failed writes preserve previous records during migration, creation, editing and deletion", function () {
    const storage = useTestStorage();
    const original = { ...first, id: "existing" };
    const before = JSON.stringify([original, second]);
    storage.setItem(STORAGE_KEY, before);
    storage.setItem = function () { throw new Error("Storage full"); };

    for (const operation of [
        loadLoans,
        () => saveLoan(second),
        () => updateLoan(original.id, second),
        () => deleteLoan(original.id)
    ]) {
        assert.throws(operation, /Storage full/);
        assert.equal(storage.getItem(STORAGE_KEY), before);
    }
});

test("a failed read stops mutations before writing anything", function () {
    const storage = useTestStorage();
    let writes = 0;
    storage.getItem = function () { throw new Error("Storage unavailable"); };
    storage.setItem = function () { writes++; };
    assert.throws(() => saveLoan(first), /Storage unavailable/);
    assert.throws(() => updateLoan("existing", first), /Storage unavailable/);
    assert.throws(() => deleteLoan("existing"), /Storage unavailable/);
    assert.equal(writes, 0);
});
