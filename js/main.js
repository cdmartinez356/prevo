import { parseLoanInput } from "./validation.js";
import { loadLoans, saveLoan } from "./storage.js";
import { renderLoans, showStorageMessage } from "./ui.js";

const form = document.getElementById("loan-form");
const borrower = document.getElementById("borrower");
const amount = document.getElementById("amount");
const annualRate = document.getElementById("annual-rate");
const months = document.getElementById("months");

function refreshLoans() {
    try {
        renderLoans(loadLoans());
        showStorageMessage("");
    } catch {
        showStorageMessage("No se pudieron leer los préstamos guardados en este navegador.");
    }
}

function handleSubmit(event) {
    event.preventDefault();
    const result = parseLoanInput(borrower.value, amount.value, annualRate.value, months.value);
    if (result.error) {
        alert(result.error);
        return;
    }

    let loans;
    try {
        loans = saveLoan(result.loan);
    } catch {
        showStorageMessage("No se guardó el préstamo. Revisa el almacenamiento del navegador y vuelve a intentarlo.");
        return;
    }

    renderLoans(loans);
    showStorageMessage("");
    form.reset();
}

form.addEventListener("submit", handleSubmit);
window.addEventListener("storage", refreshLoans);
refreshLoans();
