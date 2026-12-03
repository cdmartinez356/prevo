# Loan Manager

A Spanish-language web application for registering, editing and deleting fictional loans and calculating simple interest. Built with HTML, CSS and vanilla JavaScript.

## Project Status

- Latest tagged version: `v0.1.0`
- Development target: `v0.2.0` (unreleased)
- Stage: Functional Alpha (pre-MVP)

## Getting Started

Open the repository folder in VS Code. Right-click `index.html` and choose **Open with Live Server**. The browser loads the JavaScript modules over HTTP.

Alternatively, run the following command in the project folder if Python is installed, then open <http://localhost:8000/>.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

The application runs directly in a modern browser and requires no package installation or build step.

## Registering a Loan

| Field | Accepted values |
| --- | --- |
| Borrower | Up to 30 characters, using letters from the Spanish alphabet and spaces |
| Amount | $1 to $100,000 |
| Annual interest rate | 0% to 100% |
| Term | 1 to 60 whole months |

Amounts and rates accept a comma or a point as the decimal separator, with up to two decimal places. Enter `1250,50` or `1250.50` for the same amount. Thousands separators and mixed separators are rejected.

A successful submission adds a table row, updates the active loan count and clears the form. Reloading the page restores the rows and their count.

## Editing and Deleting Loans

- Choose **Editar** on a row to fill the existing form with that loan. **Guardar cambios** validates the fields, updates the same record and recalculates the total and installments. Its position and the loan count stay the same.
- **Cancelar edición** discards the draft and returns the form to registration mode.
- Choose **Eliminar** and confirm the borrower and amount in the browser dialog. The row disappears and the count decreases after the deletion is saved. Dismissing the dialog keeps the row and the current draft.

## Calculations and Rounding

Interest is calculated on the original principal for the entire term:

```text
interest = principal × (annual rate / 100) × (months / 12)
total = principal + interest
```

The application stores the amount in cents and the annual rate in hundredths of a percentage point. For example, $12.50 becomes `1250` cents, and 12.50% becomes `1250` rate units. Interest rounds to the nearest cent once, with half a cent rounded up.

If the total cannot be divided evenly, the first installments receive one extra cent each until the remainder is allocated. For a fictional $100 loan at 0% over three months, the table shows `1 × $33.34 + 2 × $33.33`. These payments add up to exactly $100.

## Local Storage

The browser saves each loan's ID, borrower, amount, annual rate and term in the existing JSON array under `gestor-prestamos.loans.v1`. Each new ID is checked against the list. An ID identifies the same loan even if its borrower changes or two rows have identical values. Totals, installments and the count are calculated from the stored inputs.

When an older list is opened, the app validates every record before adding missing IDs. It preserves existing unique IDs and row order. If an ID appears twice, the first record keeps it and the later record receives a new one. The entire migration is saved in one write. Later reads reuse the saved IDs.

Use the same browser profile, address and port to reopen the list. Clearing site data removes the records. Make changes from one tab at a time because simultaneous writes can overwrite each other. If a read or write fails, the app displays an error and preserves the previous stored data and the current form values.

## Project Structure

| File | Responsibility |
| --- | --- |
| `index.html` | Spanish form, counter and table |
| `css/styles.css` | Layout, typography and colors |
| `js/main.js` | Load records, switch form modes and coordinate registration, editing and confirmed deletion |
| `js/validation.js` | Validate input and convert decimals to integer units |
| `js/loans.js` | Calculate simple interest, total and monthly installments |
| `js/storage.js` | Assign persistent IDs, migrate older records and save changes to the local list |
| `js/ui.js` | Display records, row actions, count and storage messages |
| `tests/loans.test.mjs` | Regression tests using Node's built-in test runner |
| `README.md` | Setup, calculation rules and roadmap |

## Verification

Run the regression suite with Node.js 24:

```sh
node --test tests/loans.test.mjs
```

For a manual check, open the app through Live Server in a fresh browser profile:

1. Register two fictional loans for the same borrower. Check that the count is two.
2. Edit one loan, change its amount and cancel. Check that both original rows remain.
3. Edit that row again and save $150 at 12% for six months. Check that the total is $159, the monthly installment is $26.50 and the other row is unchanged.
4. Reload and verify both rows. Dismiss a deletion once, then confirm it. Reload again and verify the remaining row and the singular count.

## Roadmap

### Phase 1 — Prototype Improvements

- [x] Build the form, table and basic interface.
- [x] Set the document language to Spanish.
- [x] Update the counter from the displayed loan list.
- [x] Validate amounts, rates and terms, including decimal commas and points.
- [x] Review simple interest and distribute rounding remainders.
- [x] Restore records from localStorage.
- [x] Separate JavaScript responsibilities with ES modules.
- [x] Add regression tests for validation, calculations and storage.

### Phase 2 — Loan Management

- [x] Assign persistent unique identifiers and migrate existing records.
- [x] Edit loans, recalculate installments and cancel edits.
- [x] Confirm deletions, save the remaining records and refresh the count.
- [ ] Add dates and due dates.
- [ ] Manage payments and outstanding balances.
- [ ] Implement loan statuses.
- [ ] Add search and filtering.

### Phase 3 — UI/UX Improvements

- [ ] Redesign the interface in Figma.
- [ ] Implement responsive design.
- [ ] Add a statistics dashboard.
- [ ] Improve accessibility.
- [ ] Add inline field validation messages.

### Phase 4 — MVP Preparation

- [ ] Automate end-to-end browser tests.
- [ ] Expand documentation as loan management features are added.
- [ ] Deploy a live demo.

## Development Workflow

- `main` holds stable versions.
- `develop` integrates reviewed work.
- Topic branches hold fixes, refactors and new features.

## Author

Carlos Daniel Martínez, Systems Engineering Student. [GitHub profile](https://github.com/cdmartinez356)
