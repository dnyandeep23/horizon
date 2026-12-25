"use client";

import { useState, useRef, useEffect } from "react";
import a from "./accounts.json";

const lakh = (x) => "₹" + (x / 1e7).toFixed(2) + " lakh";
const rs = (x) => "₹" + Math.round(x / 100).toLocaleString("en-IN");
const exact = (x) =>
  "₹" +
  (x / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const sum = (list) => list.reduce((total, x) => total + x, 0);
const bills = a.buyers.flatMap((b) => b.open);
const ageing = [0, 30, 60, 90].map((min, i) =>
  sum(
    bills
      .filter((x) => (!i || x.age > min) && (i === 3 || x.age <= min + 30))
      .map((x) => x.amount),
  ),
);
const priority = [...a.buyers].sort(
  (x, y) =>
    Number(y.open[0]?.age > 60) - Number(x.open[0]?.age > 60) || y.due - x.due,
);
const top =
  ((100 * sum(a.buyers.slice(0, 3).map((b) => b.sales))) / a.sales).toFixed(1) +
  "%";
const sections = {
  sales: [
    "Bikri aur kamai",
    "Sales & earnings",
    lakh(a.sales) + " bikri · GST ke bina",
  ],
  receivables: [
    "Customers se lena hai",
    "Collections",
    lakh(a.due) + " · " + bills.length + " bill, naam aur tareekh",
  ],
  debt: [
    "Purana loan",
    "Existing loan",
    lakh(a.debt) + " baki · pichhle saal ki kisht",
  ],
  suppliers: [
    "Suppliers ko dena hai",
    "Supplier dues",
    lakh(a.suppliers) + " · November ke bill",
  ],
  bank: [
    "Bank ka hisaab",
    "Bank balances",
    lakh(a.bank) + " · saal ka sabse kam balance bhi",
  ],
  gst: [
    "GST ka hisaab",
    "GST summary",
    lakh(a.credit) + " input GST · returns se milayein",
  ],
};
const keys = Object.keys(sections);
const tabs = {
  home: "Saar",
  owes: "Customers",
  loan: "Loan",
  share: "Sharing",
};
const paths = {
  home: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  owes: "M15 21v-2a6 6 0 0 0-12 0v2 M9 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8 M16 4q6 3 0 7 M17 14q5 1 4 7",
  loan: "M2 9l10-6 10 6H2 M5 12v6 M12 12v6 M19 12v6 M2 21h20",
  share: "M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6",
  ask: "M10 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9 M19 2v6 M16 5h6",
};
function Icon({ name }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Mill() {
  return (
    <svg className="mill" viewBox="0 0 340 180" aria-hidden="true">
      <circle cx="228" cy="93" r="68" fill="#ffbb68" />
      <g
        stroke="#a1dacc"
        strokeWidth="1.6"
        fill="#13584f"
        strokeLinejoin="round"
      >
        <path d="M225 150l5-97h15l5 97m10 0 7-121h15l6 121" />
        <path d="M42 157V96l65-34v34l65-34v34l65-34v40h75v55z" />
        {[55, 120, 185, 253].map((x) => (
          <path key={x} d={`M${x} 111h41v21h-41z m14 0v21m14 0v-21`} />
        ))}
        <path d="M9 157h330M70 166h117m20 0h62M15 58h49m-26-9h51m56-24h39" />
      </g>
    </svg>
  );
}
function Trend({ owner }) {
  const [month, pick] = useState("Nov");
  return (
    <article>
      <div className="between">
        <h2>{owner ? "Har mahine ki bikri" : "Monthly revenue"}</h2>
        <b>
          {month} · {lakh(a.monthly[month])}
        </b>
      </div>
      <small>
        Dec 2025 – Nov 2026 · ₹ lakh {owner ? "GST ke bina" : "excl. GST"}
      </small>
      <div className="bars">
        {Object.entries(a.monthly).map(([m, v]) => (
          <button
            key={m}
            aria-label={m + " " + lakh(v)}
            aria-pressed={m === month}
            onClick={() => pick(m)}
          >
            <i style={{ height: (v / 7e8) * 100 + "%" }} />
            {m}
          </button>
        ))}
      </div>
      <p>
        {owner
          ? "June aur July mein ausat bikri ₹47.14 lakh thi, Dec–May se 15% kam. Sabhi 12 customers ne kharida. Daam wahi the, maal kam bika. August se bikri phir badhi."
          : "Jun–Jul averaged ₹47.14 lakh, down 15% from Dec–May. All 12 buyers remained active at unchanged prices. Aug–Nov recovered to ₹57.19 lakh per month."}
      </p>
    </article>
  );
}
function Customers({ owner }) {
  const [query, set] = useState("");
  const list = priority.filter((b) =>
    b.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <article>
      <div className="between">
        <h2>
          {owner ? "Sabhi customers" : "Customer ledger"} · {list.length}
        </h2>
        <input
          type="search"
          aria-label="Search customers"
          placeholder={owner ? "Naam khojein" : "Search customers"}
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <p>
        {owner
          ? "60 din se purane bill pehle, phir badi rakam. Naam kholkar bill dekhein."
          : "Invoices over 60 days first, then largest balance. Age is measured from invoice date. Terms are unavailable."}
      </p>
      {!list.length && (
        <p>{owner ? "Koi naam nahi mila." : "No matching customer."}</p>
      )}
      {list.map((b) => (
        <details key={b.name}>
          <summary>
            <span>
              {b.name}
              <small>
                {b.open.length} {owner ? "bill baki" : "open"}{" "}
                {b.due > 0 && (
                  <>
                    {" "}
                    · {owner ? "sabse purana" : "oldest"}{" "}
                    <b className={b.open[0].age > 60 ? "risk" : ""}>
                      {b.open[0].age} {owner ? "din" : "days"}
                    </b>
                  </>
                )}
              </small>
            </span>
            <strong>{lakh(b.due)}</strong>
          </summary>
          <p>
            {owner ? "Aakhri payment" : "Last receipt"} {b.last} ·{" "}
            {owner ? "Ausat" : "Weighted average"} {b.days}{" "}
            {owner ? "din" : "days"}
          </p>
          {b.open.map((i) => (
            <div className="line" key={i.ref}>
              <span>
                {i.ref} · {i.day}
              </span>
              <b>{exact(i.amount)}</b>
            </div>
          ))}
        </details>
      ))}
    </article>
  );
}
function Assistant({ visible, owner, allowed, emi, years, coverage, close }) {
  const panel = useRef(null);
  const [log, set] = useState([]);
  const [input, type] = useState("");
  const thread = useRef(null);
  useEffect(() => {
    if (visible) panel.current.showModal();
  }, [visible]);
  useEffect(() => {
    if (visible) thread.current.scrollTop = thread.current.scrollHeight;
  }, [log, visible]);
  const questions = [
    [
      /gst|tax/i,
      "GST",
      "gst",
      "GST",
      lakh(a.output) +
        " output GST · " +
        lakh(a.credit) +
        " input GST · " +
        lakh(a.gstPaid) +
        (owner
          ? " payment. CA se returns check karayein."
          : " paid. Reconcile with GSTR-3B and 2B before treating credit as available."),
    ],
    [
      /bank|balance|cash/i,
      owner ? "Bank mein kitna hai?" : "Bank balance",
      "bank",
      "Bank ledger",
      lakh(a.bank) +
        " · 30 Nov 2026. " +
        (owner ? "Sabse kam " : "Minimum ") +
        lakh(a.low) +
        " · " +
        a.lowDate +
        ".",
    ],
    [
      /supplier|payable/i,
      owner ? "Suppliers ko kitna dena hai?" : "Supplier dues",
      "suppliers",
      "Sundry creditors",
      lakh(a.suppliers) + " · November 2026",
    ],
    [
      /emi|loan|afford|debt|carry|45|kisht/i,
      owner ? "Kisht kitni hogi?" : "Loan capacity",
      "sales debt",
      "P&L + loan payments · 11.5%",
      owner
        ? years +
          " saal ke liye nayi EMI " +
          rs(emi) +
          ". Purana loan " +
          lakh(a.debt) +
          " baki hai. Dono kishton ke baad ausat kamai " +
          lakh((a.ebitda - a.service) / 12 - emi) +
          " mahina, tax aur atke paise alag."
        : lakh(a.debt) +
          " outstanding. New EMI " +
          rs(emi) +
          " over " +
          years +
          " years. EBITDA covers combined annual service " +
          coverage +
          "×. Verify cash flows.",
    ],
    [
      /top|depend|concentr/i,
      owner ? "Top 3 ki bikri?" : "Top 3 customers",
      "sales receivables",
      "Sales + receipts",
      top +
        " · " +
        a.buyers
          .slice(0, 3)
          .map((b) => b.name + " " + b.days + (owner ? " din" : " days"))
          .join(", "),
    ],
    [
      /june|july|sales|stable|revenue|bikri|drop/i,
      owner ? "June–July mein kya hua?" : "Revenue trend",
      "sales",
      "264 sales invoices",
      owner
        ? "Daam nahi badle. Sabhi 12 customers ne kharida, par maal kam bika. June–July mein bikri 15% giri, August se badhi. Wajah ke liye orders check karein."
        : "Jun–Jul sales fell 15% vs Dec–May. Prices held and all buyers remained active. Volume recovered from August. Confirm the cause with order records.",
    ],
    [
      /owe|call|late|payment|paisa|customer|lena|bill/i,
      owner ? "Pehle kisko call karun?" : "Collection risk",
      "receivables",
      "34 open invoices",
      owner
        ? "Sunrise Agro ke 8 bill, ₹21.07 lakh baki. Pehle unse payment ki tareekh lein, phir Bharat Rail se 3 August ka bill poochhein."
        : "Sunrise Agro owes ₹21.07 lakh across eight invoices. Verify Bharat Rail’s skipped 3 August invoice.",
    ],
    [
      /share|ask|offer|verify/i,
      owner ? "Kya share karun?" : "Before an offer",
      "",
      "Review checklist",
      owner
        ? "Bikri, baki bill aur purane loan se shuru karein. Sharing mein har hissa alag chunein."
        : "Verify bank statements, GST returns, proprietor identity, collection plans and the machine quotation.",
    ],
  ];
  function ask(text, item) {
    const buyer = a.buyers.find((b) =>
      text.toLowerCase().includes(b.name.split(" ")[0].toLowerCase()),
    );
    const match =
      item ||
      (buyer
        ? [
            null,
            null,
            "receivables",
            "Open invoices",
            buyer.name +
              " · " +
              lakh(buyer.due) +
              " · " +
              buyer.open.length +
              (owner ? " bill baki" : " open"),
          ]
        : questions.find((q) => q[0].test(text)));
    const [, , scope, source, answer] = match || [];
    set([
      ...log,
      [
        text,
        !match
          ? owner
            ? "EMI, bikri ya kisi customer ka naam likhein."
            : "Try asking about revenue, EMI or a customer by name."
          : !allowed(scope)
            ? "This requires additional sharing from the owner."
            : answer,
        match && allowed(scope) ? source : "",
      ],
    ]);
    type("");
  }
  return (
    <dialog
      className="chat"
      ref={panel}
      onClose={close}
      aria-labelledby="chat-title"
      onClick={(e) => {
        if (e.target !== panel.current) return;
        const box = panel.current.getBoundingClientRect();
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          panel.current.close();
      }}
    >
      <div className="chat-head">
        <Icon name="ask" />
        <div>
          <h2 id="chat-title">Horizon AI</h2>
          <small>
            {owner ? "Tally par aadharit demo" : "Demo · Shared data only"}
          </small>
        </div>
        <button onClick={() => panel.current.close()} aria-label="Close">
          ✕
        </button>
      </div>
      <div
        className="log"
        ref={thread}
        role="log"
        aria-label="Conversation"
        tabIndex={0}
      >
        <div className="bubble">
          {owner
            ? "Namaskar! Aap apne hisaab ke baare mein kya jaanna chahte hain?"
            : "What would you like to check about this application?"}
        </div>
        <div className="chips">
          {questions.map((q) => (
            <button key={q[1]} onClick={() => ask(q[1], q)}>
              {q[1]}
            </button>
          ))}
        </div>
        {log.map(([q, r, s], i) => (
          <div key={i}>
            <div className="bubble mine">{q}</div>
            <div className="bubble">
              {r}
              {s && <small>{s}</small>}
            </div>
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim()) ask(input.trim());
        }}
      >
        <input
          value={input}
          onChange={(e) => type(e.target.value)}
          aria-label="Question"
          autoComplete="off"
          enterKeyHint="send"
          placeholder={owner ? "Sawaal likhein…" : "Ask a question…"}
        />
        <button className="primary" disabled={!input.trim()} aria-label="Send">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20V4m-7 7 7-7 7 7" />
          </svg>
        </button>
      </form>
    </dialog>
  );
}

export default function Dashboard() {
  const [owner, role] = useState(true);
  const [tab, go] = useState("home");
  const [chat, open] = useState(false);
  const [years, term] = useState(5);
  const [shared, share] = useState(keys.slice(0, 4));
  const [pending, request] = useState([]);
  const [decision, decide] = useState("");
  const missing = keys.filter((k) => !shared.includes(k));
  const allowed = (s) =>
    owner || !s || s.split(" ").every((k) => shared.includes(k));
  const rate = 0.115 / 12;
  const emi = (45e7 * rate) / (1 - (1 + rate) ** (-12 * years));
  const annual = a.service + 12 * emi;
  const coverage = (a.ebitda / annual).toFixed(2);
  function change(next) {
    share(next);
    request(pending.filter((k) => !next.includes(k)));
    decide("");
  }
  function lock(scope) {
    const need = scope.split(" ").filter((k) => missing.includes(k));
    const sent = need.every((k) => pending.includes(k));
    return (
      <div className="lock">
        <Icon name="share" />
        <p>{need.map((k) => sections[k][1]).join(" + ")} not shared</p>
        <button
          disabled={sent}
          onClick={() => request([...new Set([...pending, ...need])])}
        >
          {sent ? "Requested" : "Request access"}
        </button>
      </div>
    );
  }
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [owner, tab]);
  const ask = (
    <button className="primary" onClick={() => open(true)}>
      <Icon name="ask" />
      {owner ? "Poochhein" : "Ask Horizon"}
    </button>
  );
  const overview = [
    ["bank", "Bank mein", a.bank, "30 Nov 2026"],
    ["receivables", "Customers se lena hai", a.due, "34 bill baki"],
    ["sales", "November ki bikri", a.monthly.Nov, "GST ke bina"],
    ["suppliers", "Suppliers ko dena hai", a.suppliers, "November ke bill"],
  ];
  return (
    <>
      <header>
        <div className="wrap between">
          <div className="brand">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <rect width="36" height="36" rx="11" fill="#10584f" />
              <path d="M8 19a10 10 0 0 1 20 0" fill="#ffbf75" />
              <path d="M6 21h24M10 25h16" stroke="white" strokeWidth="2" />
            </svg>
            Horizon
          </div>
          <div className="roles">
            {["Owner", "Lender"].map((label, i) => (
              <button
                key={label}
                aria-pressed={owner === !i}
                onClick={() => role(!i)}
              >
                {label}
                {!i && pending.length > 0 ? " •" : ""}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="between intro">
          <div>
            <small className="eyebrow">
              {owner
                ? "Kulkarni ji · Chakan, Pune"
                : "Credit review · Ms. Iyer"}{" "}
              / 30 Nov 2026
            </small>
            <h1>{a.company}</h1>
          </div>
          <div className="badge">
            ₹45 lakh · {owner ? "Nayi machine" : "Machinery loan"}
          </div>
        </div>
        {owner ? (
          <div lang="hi-Latn">
            <nav>
              {Object.entries(tabs).map(([k, label]) => (
                <button
                  key={k}
                  aria-current={tab === k ? "page" : undefined}
                  onClick={() => go(k)}
                >
                  <Icon name={k} />
                  {label}
                </button>
              ))}
              {ask}
            </nav>
            {pending.length > 0 && (
              <article className="notice">
                <h2>Bank ne aur jaankari maangi hai</h2>
                <p>{pending.map((k) => sections[k][0]).join(" · ")}</p>
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => change([...shared, ...pending])}
                  >
                    Maangi hui jaankari dein
                  </button>
                  <button onClick={() => go("share")}>Khud chunein</button>
                  <button onClick={() => request([])}>Abhi nahi</button>
                </div>
              </article>
            )}
            {tab === "home" && (
              <>
                <section className="hero">
                  <Mill />
                  <div>
                    <small className="eyebrow">
                      Pehla kaam · Sunrise Agro Equipment
                    </small>
                    <h2>{lakh(priority[0].due)} lena hai</h2>
                    <p>
                      8 bill baki hain. Aakhri payment 1 September ko aaya tha.
                      Aaj phone karke agli payment ki tareekh lein.
                    </p>
                    <button onClick={() => go("owes")}>
                      Saare bill dekhein <span>→</span>
                    </button>
                  </div>
                </section>
                <div className="metrics">
                  {overview.map(([k, label, value, note]) => (
                    <article key={k}>
                      <small>{label}</small>
                      <strong>{lakh(value)}</strong>
                      <small>{note}</small>
                    </article>
                  ))}
                </div>
                <div className="split">
                  <Trend owner />
                  <article>
                    <small className="eyebrow">
                      Machine loan · {years} saal
                    </small>
                    <h2 className="amount">{rs(emi)} / mahina</h2>
                    <p>
                      11.5% saalana byaj par nayi kisht. Purane loan ki kisht
                      bhi jod kar dekhein.
                    </p>
                    <button onClick={() => go("loan")}>
                      Kisht ka hisaab →
                    </button>
                  </article>
                </div>
              </>
            )}
            {tab === "owes" && (
              <>
                <article className="notice">
                  <h2>{lakh(a.due)} lena hai</h2>
                  <p>
                    Sunrise Agro se pehle baat karein. Bharat Rail se 3 August
                    ke bill ke baare mein poochhein. Uske baad ke kuch bill mil
                    chuke hain.
                  </p>
                </article>
                <Customers owner />
              </>
            )}
            {tab === "loan" && (
              <div className="split">
                <article>
                  <h2>Har mahine kitna dena hoga?</h2>
                  <p>₹45 lakh · 11.5% saalana byaj ka andaaza</p>
                  <label htmlFor="term">Loan ki avadhi · {years} saal</label>
                  <input
                    id="term"
                    type="range"
                    min="3"
                    max="7"
                    value={years}
                    onChange={(e) => {
                      term(+e.target.value);
                      decide("");
                    }}
                  />
                  <div className="between">
                    <small>3 saal</small>
                    <small>7 saal</small>
                  </div>
                  {[
                    ["Nayi EMI", emi],
                    ["Purani kisht ka ausat", a.service / 12],
                    ["Dono milakar", annual / 12],
                    ["Kisht se pehle ausat kamai", a.ebitda / 12],
                  ].map(([k, v]) => (
                    <div className="line" key={k}>
                      {k}
                      <strong>{rs(v)}</strong>
                    </div>
                  ))}
                </article>
                <article className="dark">
                  <small>Kisht ke baad ausat kamai</small>
                  <h2 className="amount">{lakh((a.ebitda - annual) / 12)}</h2>
                  <p>
                    Har mahine ki kamai se kisht bharna mumkin lagta hai. Lekin
                    customers se paise der se mil sakte hain. Tax aur bade
                    kharche bhi alag hain.
                  </p>
                  <p>
                    Yeh bank ka balance nahi hai. Machine se nayi kamai nahi
                    jodi hai.
                  </p>
                  <button onClick={() => go("share")}>
                    Bank se kya baantein? →
                  </button>
                </article>
                <Trend owner />
              </div>
            )}
            {tab === "share" && (
              <>
                <div className="between">
                  <h2>Bank ko kya dikhayein? · {shared.length}/6</h2>
                  <div className="actions">
                    <button onClick={() => change([])}>Sab band</button>
                    <button onClick={() => change(keys)}>
                      Sab share karein
                    </button>
                  </div>
                </div>
                <p>
                  Har badlav turant bank ki screen par dikhega. Baki rakam ke
                  saath customer ke naam aur bill bhi dikhenge.
                </p>
                <div className="pairs">
                  {keys.map((k) => (
                    <article key={k} className="between choice">
                      <div>
                        <h3>{sections[k][0]}</h3>
                        <small>{sections[k][2]}</small>
                      </div>
                      <button
                        role="switch"
                        aria-checked={shared.includes(k)}
                        aria-label={sections[k][0]}
                        onClick={() =>
                          change(
                            shared.includes(k)
                              ? shared.filter((x) => x !== k)
                              : [...shared, k],
                          )
                        }
                      />
                    </article>
                  ))}
                </div>
                <button className="primary" onClick={() => role(false)}>
                  Bank ki screen dekhein →
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            <section className="review between">
              <div>
                <small className="eyebrow">
                  Preliminary assessment · {shared.length}/6 shared
                </small>
                <h2>
                  {allowed("sales debt receivables")
                    ? "Consider with conditions"
                    : "More information needed"}
                </h2>
                <p>
                  {allowed("sales debt receivables")
                    ? coverage +
                      "× earnings coverage. Verify collections, cash flow and ownership before an offer."
                    : "Request earnings, loan history and collections to assess repayment."}
                </p>
              </div>
              {ask}
            </section>
            <div className="metrics">
              {[
                ["sales", "Annual sales", a.sales],
                ["sales", "EBITDA estimate", a.ebitda],
                ["debt", "Existing debt", a.debt],
                ["receivables", "Receivables", a.due],
              ].map(([k, title, v]) => (
                <article key={title}>
                  <small>{title}</small>
                  <strong>{allowed(k) ? lakh(v) : "Private"}</strong>
                </article>
              ))}
            </div>
            <div className="pairs">
              {allowed("sales") ? (
                <Trend owner={false} />
              ) : (
                <article>
                  <h2>Monthly sales</h2>
                  {lock("sales")}
                </article>
              )}
              <article>
                <h2>Debt capacity</h2>
                <p>
                  ₹45 lakh · {years} years · 11.5% assumed · {rs(emi)}/mo
                </p>
                {allowed("sales debt") ? (
                  <>
                    {[
                      ["Existing service · last 12 months", lakh(a.service)],
                      ["New service · annual", lakh(12 * emi)],
                      ["Combined service", lakh(annual)],
                      ["EBITDA / service", coverage + "×"],
                    ].map(([k, v]) => (
                      <div className="line" key={k}>
                        {k}
                        <b>{v}</b>
                      </div>
                    ))}
                    <small>
                      Indicative only. Check tax, working capital and cash
                      flows.
                    </small>
                  </>
                ) : (
                  lock("sales debt")
                )}
              </article>
              <article>
                <h2>Customer concentration</h2>
                {allowed("sales receivables") ? (
                  <>
                    <p>
                      Top three account for {top} of sales. Payment times are
                      weighted by receipt amount.
                    </p>
                    {a.buyers.slice(0, 3).map((b) => (
                      <div className="line" key={b.name}>
                        {b.name}
                        <b>
                          {((100 * b.sales) / a.sales).toFixed(1)}% · {b.days}d
                        </b>
                      </div>
                    ))}
                  </>
                ) : (
                  lock("sales receivables")
                )}
              </article>
              <article>
                <h2>Invoice ageing · gross</h2>
                {allowed("receivables") ? (
                  <>
                    <p>
                      Confirm Sunrise Agro’s collection plan and Bharat Rail’s
                      skipped August invoice.
                    </p>
                    {ageing.map((v, i) => (
                      <div className="line" key={i}>
                        {["0–30", "31–60", "61–90", "Over 90"][i]} days
                        <b>{lakh(v)}</b>
                      </div>
                    ))}
                  </>
                ) : (
                  lock("receivables")
                )}
              </article>
              {["bank", "gst", "suppliers", "debt"].map((k, i) => (
                <article key={k}>
                  <h2>{sections[k][1]}</h2>
                  {allowed(k) ? (
                    <p>
                      {
                        [
                          lakh(a.bank) +
                            " closing. Daily low " +
                            lakh(a.low) +
                            " on " +
                            a.lowDate +
                            ". Verify overdraft arrangements and owner contribution.",
                          lakh(a.output) +
                            " output, " +
                            lakh(a.credit) +
                            " input and " +
                            lakh(a.gstPaid) +
                            " paid. Payments match Dec–Oct net tax within rounding. November net tax is ₹4.86 lakh. Check returns and ledger mapping.",
                          lakh(a.suppliers) +
                            " outstanding, all from November. Confirm supplier terms.",
                          lakh(a.debt) +
                            " outstanding. Principal ₹1.10 lakh per month. Confirm the remaining schedule.",
                        ][i]
                      }
                    </p>
                  ) : (
                    lock(k)
                  )}
                </article>
              ))}
            </div>
            {allowed("receivables") && <Customers owner={false} />}
            <article>
              <h2>Review outcome</h2>
              <p>
                Request audited accounts, proprietor identification, statements,
                GST returns and a machine quotation. This demo records the
                review locally.
              </p>
              <div className="actions">
                {missing.length > 0 && (
                  <button
                    disabled={pending.length === missing.length}
                    onClick={() => request(missing)}
                  >
                    Request all missing data
                  </button>
                )}
                {["Hold", "Decline", "Conditional offer"].map((d) => (
                  <button
                    key={d}
                    disabled={
                      d === "Conditional offer" &&
                      !allowed("sales debt receivables")
                    }
                    aria-pressed={decision === d}
                    onClick={() => decide(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </article>
          </>
        )}
        <footer>
          Tally · Dec 2025 – Nov 2026 ·{" "}
          {owner ? "Aakhri update 30 Nov 2026" : "Owner-controlled demo"}
        </footer>
      </main>
      <Assistant
        key={[owner, years, ...shared].join("-")}
        visible={chat}
        owner={owner}
        allowed={allowed}
        years={years}
        emi={emi}
        coverage={coverage}
        close={() => open(false)}
      />
    </>
  );
}
