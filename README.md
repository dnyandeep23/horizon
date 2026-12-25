<div align="center">

# Horizon

### Business numbers. Clearer lending conversations.

A responsive, two-sided lending prototype for **Shree Ganesh Polymers’ ₹45 lakh machinery loan** — connecting a business owner’s everyday questions with a lender’s credit review.

**Next.js 15 · React 19 · Tally-backed data · Static export**

[Get started](#get-started) · [Walkthrough](#demo-walkthrough) · [Data analysis](ANALYSIS.md) · [Design & architecture](THINKING.md)

</div>

![Horizon device mockups showing the lender dashboard on a laptop and the owner overview on a tablet and phone](docs/images/device-mockups.png)

*Actual app screenshots in illustrative device frames. Mobile: 390 × 844; tablet: 820 × 1080; desktop: 1440 × 1000 CSS pixels.*

## What Horizon does

Horizon turns the supplied Tally export into a shared lending conversation. The owner explores sales, collections and loan affordability in Roman Hindi; the lender reviews earnings, receivables and existing debt in English. Both views use the same accounting snapshot and loan selection.

| For the business owner | For the lender |
| --- | --- |
| Phone-first business summary and monthly sales | Preliminary credit assessment with supporting metrics |
| Searchable list of 12 customers and expandable open invoices | Collections ageing and customer concentration |
| Adjustable loan term with estimated EMI | Earnings coverage incorporating existing debt service |
| Category-level sharing choices | Requests for missing information |
| Contextual “Ask Horizon” answers | Answers limited by the current sharing scope |

The prototype covers **761 vouchers from December 2025 to November 2026**, with an assessment date of **30 November 2026**. The source figures and accounting assumptions are documented in [ANALYSIS.md](ANALYSIS.md).

## Device previews

Open a screenshot to inspect the interface at its captured resolution.

| Mobile · owner | Tablet · owner | Desktop · lender |
| :---: | :---: | :---: |
| [![Owner mobile overview](docs/images/owner-mobile.png)](docs/images/owner-mobile.png) | [![Owner tablet overview](docs/images/owner-tablet.png)](docs/images/owner-tablet.png) | [![Lender desktop review](docs/images/lender-desktop.png)](docs/images/lender-desktop.png) |

## Get started

Use **Node.js 22+** and npm. Python 3 is only needed if you want to rebuild the accounting snapshot.

From the repository root:

```bash
cd prototype
npm ci
npm run dev
```

Open **http://localhost:3000**. Use the **Owner / Lender** switch at the top to move between perspectives.

No API keys, database or environment configuration are required. [prototype/.env.example](prototype/.env.example) explains the demo configuration.

### Build and preview

```bash
cd prototype
npm run build
python3 -m http.server 8080 --directory out
```

Open **http://localhost:8080** to preview the exported site. The build writes static files to `prototype/out/`; deploy that directory to a static host. Because this app uses `output: "export"`, use a static file server for the production preview rather than `npm start`.

For hosting under a subdirectory, such as a GitHub Pages project URL, configure the appropriate Next.js `basePath` in [next.config.mjs](prototype/next.config.mjs) before building.

## Demo walkthrough

1. **Start as Owner.** Read the business summary and select a month in the sales chart.
2. **Open Customers.** Search a buyer and expand their open invoices. Balances include GST; customers with bills older than 60 days are prioritised.
3. **Open Loan.** Adjust the repayment term and observe the EMI and earnings coverage. The calculation includes historical debt service and excludes assumed income from the new machine.
4. **Open Sharing.** Change which accounting categories the lender can see. Bank and GST information start unshared.
5. **Switch to Lender.** Review the assessment and request a missing category, or request all missing categories.
6. **Return to Owner.** Approve or decline the request, then revisit the lender view to see the effect.
7. **Ask Horizon.** Try a GST question before and after sharing GST data. Responses use topic matching, snapshot calculations and the active view’s sharing scope.

Changes to loan terms or sharing scope reset the lender’s review selection. Refreshing the page resets the demo session.

## How it works

```text
Supplied Tally XML
        │
        ▼
Python snapshot parser + reconciliation checks
        │
        ▼
app/accounts.json (amounts stored in paise)
        │
        ▼
Next.js / React interface
        ├── Owner: summary, customers, loan, sharing
        └── Lender: assessment, evidence, information requests
```

The committed snapshot is ready to use. To regenerate it from the supplied XML:

```bash
cd prototype
python3 snapshot.py
```

The parser checks voucher rounding, invoice allocations, receivables, sales and bank balance. Its validations and narrative are specific to this challenge dataset.

## Project structure

```text
Horizon/
├── README.md                  # Project overview and setup
├── ANALYSIS.md                # Accounting analysis and credit evidence
├── THINKING.md                # Credit note, AI architecture and design choices
├── docs/images/               # Device mockups and actual UI screenshots
├── data/                      # Challenge brief, job description and Tally XML
├── prototype/
│   ├── app/
│   │   ├── dashboard.jsx      # Interactive owner and lender views
│   │   ├── accounts.json      # Generated accounting snapshot
│   │   ├── globals.css        # Responsive styling
│   │   ├── layout.js          # Root layout and metadata
│   │   └── page.js            # App entry point
│   ├── snapshot.py            # Tally parsing and validation
│   ├── next.config.mjs        # Static export configuration
│   └── .env.example           # Configuration notes
└── submission/
    └── EMAIL.md               # Submission email draft
```

## Prototype boundaries

- **Sharing demonstrates visibility, not secure access control.** The complete snapshot is shipped to the browser. Production permissions need server-side enforcement.
- **Ask Horizon is deterministic.** It uses local topic matching and calculations; no language model or external service runs.
- **State is temporary.** Sharing choices, requests, chat and review selections are held in React state and reset on refresh. There is no authentication, persistence or loan submission service.
- **Coverage is an EBITDA-based proxy.** It is not verified cash availability or a lending approval. Collections, bank statements, GST and ownership require verification, as described in the credit note.

## Challenge deliverables

Submission deadline: **25 December 2026, 5:00 PM IST**. The [submission email draft](submission/EMAIL.md) contains the submission details.

- [ ] Three-minute screen recording with both teammates speaking
- [ ] Prototype link or public repository with README and `.env.example`
- [ ] `THINKING.md` exported to PDF: credit note, AI architecture, contributions, omissions and next tests
- [ ] AI chat history exports from both teammates
- [ ] One-line contribution summary per teammate and one thing previously built together
- [ ] CV for each teammate as a PDF
