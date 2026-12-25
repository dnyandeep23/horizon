# Horizon — Thinking

Shree Ganesh Polymers, ₹45 lakh machine loan. All numbers parsed from the
provided Tally export: 761 vouchers (264 sales, 96 purchases, 230 receipts,
171 payments), Dec 2025–Nov 2026, as of 30 Nov 2026. Sales ex-GST unless
marked gross.

---

## 1. Credit note — would we lend ₹45 lakh?

**Decision: Yes, with conditions.** Debt capacity is not the constraint;
receivables quality and unverified data are.

| Measure | Number | Reading |
|---|---|---|
| Revenue (12 mo) | ₹655.78L, avg ₹54.65L/mo | Jun–Jul dip, then recovery (below) |
| Gross profit / EBITDA | ₹215.62L (32.9%) / ₹126.72L (19.3%) | Material consumed ₹341.83L (purchases ₹344.62L − stock rise ₹2.80L); wages ₹45.53L, power ₹52.80L, salaries ₹50.62L, rent ₹18L, freight ₹13.33L, repairs ₹6.95L. No depreciation/tax in export, so EBITDA is an upper bound |
| Profit before dep./tax | ₹124.20L (18.9%) | After interest ₹2.52L |
| Existing debt | ₹14.80L (from ₹28L) | ₹1.10L/mo principal, ~11.5% implied, EMI ₹1.25–1.37L, ~13 months left; service ₹15.72L/yr |
| New loan | ₹45L @ 11.5%, 5 yr → EMI ₹98,967 | Service ₹11.88L/yr; combined ₹27.60L/yr |
| **DSCR** | **126.72 / 27.60 = 4.6×** | Even halving EBITDA keeps DSCR > 2× |
| Receivables | ₹105.77L gross, 34 invoices, DSO 49.9 d | Ageing 0–30d ₹64.51L, 31–60d ₹28.90L, 61–90d ₹5.02L, 90+d ₹7.35L |
| Payables | ₹35.12L, November invoices only | Suppliers paid in ~37 days; no supplier stress |

**Revenue stability.** Jun–Jul averaged ₹47.14L, −15.0% vs the Dec–May
average of ₹55.45L and −22.7% vs March (₹60.99L). It was broad-based:
every customer fell, none stopped (22 invoices every month), and selling
prices were constant all year, so this was a volume dip, not churn or price
cuts. Purchases, wages and power fell with it; margin compressed to
16.5%/16.1% because rent (₹1.5L) and salaries (~₹4.2L) are fixed.
Aug–Nov averaged ₹57.19L and October (₹61.50L) was the year high. We read
Jun–Jul as temporary/seasonal, and the prototype gives the owner exactly
that explanation to give the bank.

**Concentration and payment behaviour.** Top 3 customers are 47.9% of sales
— Ashoka Auto ₹144.27L (22.0%), Deccan Engineering ₹98.41L (15.0%),
Meridian Packaging ₹71.60L (10.9%) — but they pay in 43/46/36 days.
Across 230 paid invoices the weighted average is 41.2 days (median 42,
max 59), with no partial payments and no credit notes. Concentration is a
watch item, not a decline reason.

**Biggest risk: Sunrise Agro has stopped paying.** Eight invoices,
₹21.07L gross, oldest 7 Aug; last receipt 1 Sep (for an 18 Jul invoice);
supply continued to 18 Nov. It was already the slowest payer (49.8 days).
Bharat Rail similarly skipped its 3 Aug invoice (₹2.10L, 119 days) while
paying later ones — the pattern of a dispute or deduction. Together they
are ₹30.87L, 29.2% of receivables. Writing Sunrise off (₹17.85L ex-GST)
would erase ~14% of PBT, and continuing to supply a non-payer signals weak
credit control — the behaviour, more than the amount, is what we price.

**Verify before disbursal** (data-quality flags a lender would spot):
bank balance is ₹66.91L — more than the loan — yet end-of-day balance went
negative Jan–Mar (min −₹14.03L, 20 Jan) with no overdraft ledger or
interest. GST payments of ₹51.15L match Dec–Oct net tax within rounding.
November net tax is ₹4.86L. Verify filings because the export omits the
input offset journal. Check for missing depreciation, tax and owner
drawings; opening receivables/payables are zero; opening ledger balances
do not balance (₹14L net credit excess); the brief names Mr. Kulkarni but
the capital ledger says Rajesh Mehta (₹62L).

**Conditions / asks:** (1) Sunrise collection plan and stop-supply until
cleared; explain Bharat's skipped invoice. (2) Bank statements and GST
returns (GSTR-3B/2B) reconciled to Tally. (3) Audited financials with
depreciation and tax; proprietor KYC. (4) Machine invoice/valuation,
hypothecation, and owner margin contribution — why borrow in full with
₹66.91L in the bank? (5) Personal guarantee, escrow of Ashoka/Deccan
receivables, minimum-DSCR covenant.

---

## 2. AI architecture — correct numbers from Tally data

Principle: **the LLM never does arithmetic and never sees unshared data.**
It routes a question to typed tools; deterministic code computes; the LLM
narrates the returned JSON with citations.

```mermaid
flowchart LR
  T[Tally export / TallyPrime XML-ODBC<br/>via Horizon MCP server] --> P[Deterministic parser<br/>Python, lxml, Decimal]
  P --> V[Validation & reconciliation<br/>double-entry, bill matching]
  V --> DB[(PostgreSQL 16<br/>system of record + RLS)]
  DB --> G[Graph projection<br/>customer→invoice→payment]
  DB --> TOOLS[Typed finance tools<br/>SQL + Python, paise-exact]
  G --> TOOLS
  Q[Owner / lender question] --> LLM[LLM router + narrator<br/>Gemini Flash / Claude, tool calling]
  LLM -->|tool call + grant scope| TOOLS
  TOOLS -->|result JSON + voucher IDs| LLM
  LLM --> A[Answer with sources<br/>same numbers both sides]
  DOCS[Narrations, GST notices, policy docs] --> RAG[Hybrid search<br/>pgvector + BM25] --> LLM
```

**Data model.** PostgreSQL is the source of truth, not a graph database:
accounting is double-entry, and the hard questions are exact sums,
ageing and ratios — relational strengths, with ACID and row-level
security. Tables: `businesses, ledgers, vouchers, ledger_entries,
bill_allocations, invoices, receipts, stock_items, sharing_grants,
audit_log`. Bill allocations are first-class rows, because "who owes me"
is invoice-minus-allocations, not a ledger balance. Amounts are
`NUMERIC`/Python `Decimal`, never float. A graph projection (Apache AGE
on the same Postgres, avoiding a second datastore) models
`Customer → Invoice → Payment`, `Supplier → Purchase → Payment`,
`Business → Loan`, for traversal questions ("which invoices did this
receipt settle, what else does that customer owe?"). Entity names map to
FIBO concepts (counterparty, invoice, loan, payment) so a second ERP
(Zoho, Busy) maps onto the same schema. Embeddings (pgvector) exist only
for unstructured text — narrations, notices, lender policy — never for
numbers.

**Answering a question.** The LLM (Gemini 2.5 Flash via AI Studio for cost,
behind an interface so Claude/GPT can swap in) classifies intent and calls
one or more typed tools: `receivables_ageing(as_of)`,
`customer_concentration(top_n)`, `revenue_trend(months)`,
`payment_behaviour(customer)`, `debt_service(new_loan, rate, tenure)`,
`emi(...)`, `explain_sales_change(period)`. Each tool is ordinary
SQL/Python, unit-tested, and returns values plus provenance (voucher
numbers, invoice IDs, date range). The LLM's only jobs are choosing tools,
asking a clarifying question when the period/customer is ambiguous, and
phrasing the result — in plain Hindi/Marathi-mix for the owner, credit
language for the lender. Agent loops are capped (≤4 tool calls); if no
tool matches, it says so instead of guessing, as the prototype does.

**Correctness.** Three layers. (1) *Ingestion:* every voucher must balance
(debits = credits), every receipt allocation must match an open invoice,
ledger totals reconcile to the export; failures quarantine, never silently
drop — this dataset's own flags (unbalanced opening balances, unreconciled
ITC, negative bank days) are exactly what this layer should surface.
(2) *Golden tests:* a pytest suite of question→expected-answer pairs with
known values from this file (revenue ₹655.78L, top-3 47.9%, Sunrise
₹21.07L/8 invoices, DSCR 4.6×), asserted paise-exact in CI on every
change; property tests (ageing buckets sum to receivables; concentration
shares sum to 100%). (3) *Runtime:* answers carry citations the UI can
open; every question, tool call, SQL and result is audit-logged; an
offline eval set scores numeric exactness separately from phrasing
(LLM-as-judge only for clarity/language, never for numbers).

**Access control.** Sharing is data, not UI state: `sharing_grants`
(business, lender, scope ∈ {sales, receivables, debt, suppliers, bank,
gst}, expiry). The lender's token carries grant IDs; the tool layer
injects `business_id` + scopes into every query, and Postgres RLS enforces
the same filter underneath, so a prompt-injection or a buggy tool cannot
widen access. Unshared ledgers are excluded from retrieval entirely — the
lender AI in the prototype refuses the GST question until the owner
approves the request, which is the behaviour this enforces server-side.
Owner approval of a lender request writes a grant; revocation takes
effect on the next query. Leakage tests (canary ledgers, cross-business
IDs, injection prompts) run in CI. The Tally connector is an MCP server
(read-only tools: `list_ledgers`, `export_vouchers(since)`) so the same
boundary holds at ingestion.

---

## 3. Design choices

**Who we designed for, in what order.** The owner is not an accountant, so
his phone home screen answers "aaj ka saar" and puts the one urgent action
first — call Sunrise — before any chart. His four questions from the brief
are his four tabs: Home, *Lena hai* (call-first list, ranked by
stuck-ness, not amount: Ashoka owes more but pays on time), *Loan* (EMI
slider and the Jun–Jul sales trend), *Share*
(toggles that say what each item reveals and what it says about him).
Language is Hindi/Marathi-mix, amounts in ₹ lakh, no accounting terms.
The lender gets the opposite order: verdict first (Yes, with conditions,
DSCR 4.6×), then evidence in her four questions' order — stability,
concentration, receivables risk, debt capacity — readable in 20 minutes.
Both sides show identical numbers; only framing differs.

**What we left out, and why.** No full P&L/balance sheet on either side
(the lender needs decision ratios, the owner needs actions; raw statements
serve neither in the moment). No stock, product-mix or supplier detail for
the owner beyond "dena hai ₹35.12L" — true, but not today's decision. No
black-box credit score: a score Ms. Iyer cannot interrogate would hide the
Sunrise story, which is the actual decision. No login/backend in the
prototype; the sharing loop is real state, because that loop *is* the
product. Bank and GST start unshared deliberately, so the request/approve
flow — and the AI's refusal — can be seen working.

**What we would test next.** With a real owner: does he understand
"₹105.77 lakh lena hai" as his money, does the call-first ranking match
his judgement, and will he share bank/GST when told why — or does the
toggle feel like a trap? With a real credit officer: is verdict-first
trusted or does she scroll to raw ageing anyway, which conditions are
actually enforceable at an NBFC, and what evidence (bank statement, GST
return) must Horizon fetch itself rather than request? We would also test
the Hindi/Marathi phrasing with owners in Chakan, and whether the AI's
citations get opened or ignored.
