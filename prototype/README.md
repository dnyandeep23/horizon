# Horizon prototype

The Next.js app for Horizon’s owner and lender experience. See the [main README](../README.md) for device mockups, features, the demo walkthrough, architecture and limitations.

## Local development

Use Node.js 22+ and npm. From this directory:

```bash
npm ci
npm run dev
```

Open http://localhost:3000. No API keys or environment configuration are required; see [.env.example](.env.example).

## Static build

```bash
npm run build
python3 -m http.server 8080 --directory out
```

Open http://localhost:8080. Deploy `out/` to a static host. `npm start` is not the preview command for this static export configuration.

## Accounting snapshot

The committed [app/accounts.json](app/accounts.json) is generated from the supplied Tally XML. Rebuild it with Python 3:

```bash
python3 snapshot.py
```

Amounts are stored in paise. The parser validates accounting totals and invoice allocations. See [ANALYSIS.md](../ANALYSIS.md) for the workings and [THINKING.md](../THINKING.md) for design decisions.

[app/dashboard.jsx](app/dashboard.jsx) contains the interactive views; [app/globals.css](app/globals.css) defines the responsive layouts. The complete dataset is included in the browser, sharing is a visibility demo, and refreshing resets session state.
