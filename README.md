# Expense Reimbursement Generator

Minimal browser-only receipt organizer for reimbursement filing.

## What it does

- Lets you enter receipts one by one or paste many lines at once
- Lets you import an existing reimbursement `.xlsx` template in the same fixed format
- Sorts entries by date
- Guesses a category from the receipt description
- Generates copy-pasteable tab-separated rows for Excel
- Calculates per-category totals and a grand total
- Stores nothing after refresh unless you manually copy/download the result

## Categories

The export matches the sample reimbursement sheet columns:

- `FOOD/MEALS`
- `GIFTS/GROCERIES`
- `TRANSPO`
- `FUEL, REP`
- `MEDICAL`
- `BOOK/OFF`
- `CONSTRUCTIONS MATS`
- `MISCELLANEOUS`

## Local use

Open [index.html](/Users/william/PycharmProjects/Expenses%20and%20Reimbursements%20/index.html) in a browser.

If your browser blocks some local clipboard features, run a tiny local server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## GitHub deployment

1. Create a GitHub repository.
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md`.
3. In GitHub, open `Settings > Pages`.
4. Set the source to deploy from the main branch root.
5. Open the GitHub Pages URL.

Because this is a static site, there is no backend and no database.

## Import existing template

- Upload your existing reimbursement workbook using the file input in the app.
- The importer reads the first worksheet of your fixed-format `.xlsx` file.
- It pulls in `Name`, `ID No.`, `Report Title`, and receipt rows from the category columns.
- Old `.xls` files are not supported in this static version.

## Bulk paste format

Use one receipt per line:

```text
2026-03-01, Jollibee lunch, 160
2026-03-02, Grab ride, 240
2026-03-03, Mercury Drug medicine, 530.50
```

## Notes

- Category detection is keyword-based, so you can override it before adding a manual entry.
- The generated report is meant to be copied into your reimbursement workflow, not stored by the app.
# Reibursement-autotracker
