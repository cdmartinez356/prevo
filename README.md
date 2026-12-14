# Loan Manager

![Version](https://img.shields.io/badge/version-0.2.0-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E)
![Tests](https://img.shields.io/badge/tests-15%20passing-brightgreen)
![Status](https://img.shields.io/badge/status-functional%20prototype-lightgrey)

A lightweight, Spanish-language web application for managing fictional loans and calculating simple interest, built with HTML, CSS and vanilla JavaScript.

This project was developed to explore frontend development, modular architecture, financial calculations, browser-based persistence and software testing without relying on external frameworks or libraries.

## Project Status

- **Version:** v0.2.0
- **Stage:** Functional prototype (pre-MVP)
- **Development status:** Prototype completed

This repository represents the initial development stage of **Prevo**, a separate project that will continue exploring loan management with a redesigned user interface and an expanded product vision.

## Features

- Create, view, edit and delete loans (CRUD).
- Calculate simple annual interest.
- Display estimated monthly installments and total repayment amounts.
- Validate borrower names, amounts, interest rates and loan terms.
- Accept decimal commas and points.
- Persist records using localStorage.
- Assign unique and persistent loan identifiers.
- Migrate records from previous versions.
- Confirm destructive actions before deleting records.
- Handle storage failures while preserving existing data.
- Validate core functionality through 15 automated regression tests.

## Technologies

| Technology | Purpose |
| --- | --- |
| HTML5 | Application structure |
| CSS3 | Layout and visual presentation |
| JavaScript (ES6+) | Application logic and DOM manipulation |
| ES Modules | Modular architecture |
| localStorage | Client-side data persistence |
| Node.js | Automated testing |
| Git | Version control |

## Getting Started

Clone the repository:

```bash
git clone https://github.com/cdmartinez356/gestor-prestamos.git
cd gestor-prestamos
```

Open the project in Visual Studio Code and launch `index.html` using the Live Server extension.

Alternatively, if Python is installed, start a local HTTP server:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://localhost:8000` in your browser.

No package installation, backend server or build process is required.

## Input Validation

| Field | Accepted values |
| --- | --- |
| Borrower | Up to 30 characters, using Spanish alphabet letters and spaces |
| Amount | $1–$100,000 |
| Annual interest rate | 0%–100% |
| Loan term | 1–60 whole months |

Amounts and interest rates support up to two decimal places. Both decimal commas and points are accepted, while thousands separators and malformed values are rejected.

## Financial Calculations

The application uses a simple interest model:

```text
Interest = Principal × (Annual Rate / 100) × (Months / 12)

Total = Principal + Interest

Estimated Monthly Installment = Total / Months
```

Monetary values are represented internally as integer cents to minimize floating-point rounding issues.

When a total cannot be divided evenly, the calculation logic distributes the remaining cents across the first installments.

For example, a $100 loan at 0% interest over three months:

| Concept | Amount |
| --- | ---: |
| Principal | $100.00 |
| Interest | $0.00 |
| Estimated monthly installment | $33.33 |
| Total repayment | $100.00 |

The interface displays the rounded monthly estimate, while the internal calculation preserves the exact distribution of cents.

## Project Structure

```text
gestor-prestamos/
├── css/
│   └── styles.css
├── js/
│   ├── loans.js
│   ├── main.js
│   ├── storage.js
│   ├── ui.js
│   └── validation.js
├── tests/
│   └── loans.test.mjs
├── index.html
└── README.md
```

| Module | Responsibility |
| --- | --- |
| `main.js` | Application coordination and form management |
| `loans.js` | Financial calculations and rounding |
| `storage.js` | Persistence, identifiers and data migration |
| `validation.js` | Input validation and normalization |
| `ui.js` | DOM rendering and user interface updates |

## Testing

Run the regression suite using Node.js 24:

```bash
node --test tests/loans.test.mjs
```

Latest verified results:

```text
Tests:   15
Passed:  15
Failed:   0
```

The test suite covers input validation, financial calculations, rounding, persistent identifiers, data migration, editing, deletion and storage failures.

## Limitations

- Data is stored locally in the browser.
- Records are not synchronized across devices.
- Simultaneous changes from multiple tabs may overwrite data.
- Clearing browser site data removes stored records.
- No authentication, backend database or payment tracking is included.
- The monthly installment displayed is an estimate rounded to two decimal places.

This project is intended for educational and demonstration purposes. It is not a production-ready financial system and should not be used to store sensitive or real financial information.

## Version History

| Version | Description |
| --- | --- |
| v0.1.0 | Initial functional loan management prototype |
| v0.2.0 | Modular architecture, validation, persistence, CRUD operations, improved installment presentation and automated testing |

## Author

**Carlos Daniel Martínez**

Systems Engineering Student — Frontend Development & UI/UX Design.

[GitHub Profile](https://github.com/cdmartinez356)