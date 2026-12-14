import { calculateLoan } from "./loans.js";

const loanList = document.getElementById("loan-list");
const loanCount = document.getElementById("loan-count");
const storageMessage = document.getElementById("storage-message");

function formatMoney(cents) {
    return "$" + (cents / 100).toFixed(2);
}

function formatInstallments(result, months) {
    const averageCents = Math.round(result.totalCents / months);
    return formatMoney(averageCents);
}

function createActionButton(label, loan, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary";
    button.textContent = label;
    button.setAttribute("aria-label", `${label} préstamo de ${loan.borrower}`);
    button.addEventListener("click", function () {
        onClick(loan);
    });
    return button;
}

export function renderLoans(loans, onEdit, onDelete) {
    loanList.replaceChildren();
    loans.forEach(function (loan) {
        const result = calculateLoan(loan);
        const row = loanList.insertRow();
        row.insertCell().textContent = loan.borrower;
        row.insertCell().textContent = formatMoney(loan.amountCents);
        row.insertCell().textContent = `${loan.annualRateHundredths / 100}% / ${loan.months}m`;
        row.insertCell().textContent = formatInstallments(result, loan.months);
        row.insertCell().textContent = formatMoney(result.totalCents);
        const actions = row.insertCell();
        actions.className = "row-actions";
        actions.append(createActionButton("Editar", loan, onEdit));
        actions.append(createActionButton("Eliminar", loan, onDelete));
    });

    const label = loans.length === 1 ? "préstamo" : "préstamos";
    loanCount.textContent = `${loans.length} ${label}`;
}

export function showStorageMessage(message) {
    storageMessage.textContent = message;
    storageMessage.hidden = !message;
}
