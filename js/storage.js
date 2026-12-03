import { getLoanError } from "./validation.js";

const STORAGE_KEY = "gestor-prestamos.loans.v1";

function createLoanId(loans) {
    let id;
    do {
        id = crypto.getRandomValues(new Uint32Array(2)).join("-");
    } while (loans.some(loan => loan.id === id));
    return id;
}

function readLoans() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
        return { loans: [], idsChanged: false };
    }

    const loans = JSON.parse(saved);
    if (!Array.isArray(loans) || loans.some(loan => getLoanError(loan) !== "")) {
        throw new Error("Invalid stored loan data.");
    }
    // Work on the parsed copy so migration and any requested change can be saved together.
    const usedIds = new Set();
    let idsChanged = false;
    for (const loan of loans) {
        if (typeof loan.id !== "string" || !loan.id.trim() || usedIds.has(loan.id)) {
            loan.id = createLoanId(loans);
            idsChanged = true;
        }
        usedIds.add(loan.id);
    }
    return { loans, idsChanged };
}

function writeLoans(loans) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
    return loans;
}

export function loadLoans() {
    const { loans, idsChanged } = readLoans();
    if (idsChanged) {
        writeLoans(loans);
    }
    return loans;
}

function validateLoan(loan) {
    if (getLoanError(loan)) {
        throw new Error("Invalid loan data.");
    }
}

function findLoanIndex(loans, id) {
    const index = loans.findIndex(loan => loan.id === id);
    if (index === -1) {
        throw new Error("Loan no longer exists.");
    }
    return index;
}

export function saveLoan(loan) {
    validateLoan(loan);
    const { loans } = readLoans();
    loans.push({ ...loan, id: createLoanId(loans) });
    return writeLoans(loans);
}

export function updateLoan(id, changes) {
    validateLoan(changes);
    const { loans } = readLoans();
    const index = findLoanIndex(loans, id);
    loans[index] = { ...loans[index], ...changes, id };
    return writeLoans(loans);
}

export function deleteLoan(id) {
    const { loans } = readLoans();
    const index = findLoanIndex(loans, id);
    loans.splice(index, 1);
    return writeLoans(loans);
}
