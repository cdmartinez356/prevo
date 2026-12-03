import { parseLoanInput } from "./validation.js";
import { loadLoans, saveLoan, updateLoan, deleteLoan } from "./storage.js";
import { renderLoans, showStorageMessage } from "./ui.js";

const form = document.getElementById("loan-form");
const borrower = document.getElementById("borrower");
const amount = document.getElementById("amount");
const annualRate = document.getElementById("annual-rate");
const months = document.getElementById("months");
const formTitle = document.getElementById("form-title");
const submitButton = document.getElementById("submit-loan");
const cancelButton = document.getElementById("cancel-edit");
let editingId = null;

function startEditing(loan) {
    editingId = loan.id;
    borrower.value = loan.borrower;
    amount.value = (loan.amountCents / 100).toFixed(2);
    annualRate.value = (loan.annualRateHundredths / 100).toFixed(2);
    months.value = loan.months;
    formTitle.textContent = "Editar préstamo";
    submitButton.textContent = "Guardar cambios";
    cancelButton.hidden = false;
    showStorageMessage("");
    borrower.focus();
}

function resetForm() {
    editingId = null;
    form.reset();
    formTitle.textContent = "Nuevo préstamo";
    submitButton.textContent = "Agregar préstamo";
    cancelButton.hidden = true;
    showStorageMessage("");
    borrower.focus();
}

function handleDelete(loan) {
    const amountText = (loan.amountCents / 100).toFixed(2);
    if (!window.confirm(`¿Eliminar el préstamo de ${loan.borrower} por $${amountText}?`)) {
        return;
    }

    let loans;
    try {
        loans = deleteLoan(loan.id);
    } catch {
        showStorageMessage("No se pudo eliminar el préstamo. Revisa la lista y el almacenamiento del navegador.");
        return;
    }

    if (editingId === loan.id) {
        resetForm();
    }
    renderLoans(loans, startEditing, handleDelete);
    showStorageMessage("");
    borrower.focus();
}

function refreshLoans() {
    try {
        renderLoans(loadLoans(), startEditing, handleDelete);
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
        if (editingId === null) {
            loans = saveLoan(result.loan);
        } else {
            loans = updateLoan(editingId, result.loan);
        }
    } catch {
        showStorageMessage("No se guardó el préstamo. Revisa la lista y el almacenamiento del navegador antes de reintentar.");
        return;
    }

    renderLoans(loans, startEditing, handleDelete);
    resetForm();
}

form.addEventListener("submit", handleSubmit);
cancelButton.addEventListener("click", resetForm);
window.addEventListener("storage", refreshLoans);
refreshLoans();
