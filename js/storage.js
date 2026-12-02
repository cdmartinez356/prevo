import { getLoanError } from "./validation.js";

const STORAGE_KEY = "gestor-prestamos.loans.v1";

export function loadLoans() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
        return [];
    }

    const loans = JSON.parse(saved);
    if (!Array.isArray(loans) || loans.some(loan => getLoanError(loan) !== "")) {
        throw new Error("Invalid stored loan data.");
    }
    return loans;
}

export function saveLoan(loan) {
    const loans = loadLoans();
    loans.push(loan);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
    return loans;
}
