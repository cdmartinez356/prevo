export function calculateLoan(loan) {
    // The annual rate is stored in hundredths of a percent. The term is in months.
    const interestCents = Math.round(
        loan.amountCents * loan.annualRateHundredths * loan.months / (10000 * 12)
    );
    const totalCents = loan.amountCents + interestCents;
    const installmentCents = Math.floor(totalCents / loan.months);

    // Give one extra cent to each of the first installments until the remainder is used.
    const extraCentMonths = totalCents % loan.months;
    return { totalCents, installmentCents, extraCentMonths };
}
