const DECIMAL_PATTERN = /^\d+(?:[.,]\d{1,2})?$/;
const NAME_PATTERN = /^[A-Za-zÁÉÍÓÚÜáéíóúüÑñ ]+$/;

function isIntegerInRange(value, min, max) {
    return Number.isInteger(value) && value >= min && value <= max;
}

export function getLoanError(loan) {
    if (!loan || typeof loan.borrower !== "string" || !loan.borrower.trim()) {
        return "El nombre es obligatorio.";
    }
    if (loan.borrower.length > 30 || !NAME_PATTERN.test(loan.borrower)) {
        return "Usa solo letras y espacios en el nombre, hasta 30 caracteres.";
    }
    if (!isIntegerInRange(loan.amountCents, 100, 10000000)) {
        return "El monto debe estar entre $1 y $100000.";
    }
    if (!isIntegerInRange(loan.annualRateHundredths, 0, 10000)) {
        return "El interés anual debe estar entre 0% y 100%.";
    }
    if (!isIntegerInRange(loan.months, 1, 60)) {
        return "El plazo debe estar entre 1 y 60 meses.";
    }
    return "";
}

function toHundredths(text) {
    const parts = text.replace(",", ".").split(".");
    const fraction = parts[1] || "";
    return Number(parts[0]) * 100 + Number(fraction.padEnd(2, "0"));
}

export function parseLoanInput(borrower, amount, annualRate, months) {
    if (!DECIMAL_PATTERN.test(amount)) {
        return { error: "Monto inválido. Usa coma o punto y hasta dos decimales." };
    }
    if (!DECIMAL_PATTERN.test(annualRate)) {
        return { error: "Interés inválido. Usa coma o punto y hasta dos decimales." };
    }
    if (!/^\d+$/.test(months)) {
        return { error: "El plazo debe ser un número entero de meses." };
    }

    const loan = {
        borrower: borrower.trim().replace(/\s+/g, " "),
        amountCents: toHundredths(amount),
        annualRateHundredths: toHundredths(annualRate),
        months: Number(months)
    };
    return { loan, error: getLoanError(loan) };
}
