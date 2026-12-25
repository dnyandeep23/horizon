import "./globals.css";

export const metadata = {
  title: "Horizon — Shree Ganesh Polymers · ₹45 lakh loan",
  description:
    "Two-sided lending prototype: owner and lender screens from real Tally data.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
