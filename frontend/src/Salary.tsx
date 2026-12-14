import { useState } from "react";

type Row = { month: string; due: string; paid: string };
const empty = (): Row => ({ month: "", due: "", paid: "" });
// Work in integer paise so decimal subtraction is exact.
function paise(value: string) {
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(value)) return NaN;
  const [rupees, fraction = ""] = value.split(".");
  return Number(rupees) * 100 + Number(fraction.padEnd(2, "0"));
}
function money(value: number) {
  return "INR " + (value / 100).toFixed(2);
}
export function Salary({
  apply,
}: {
  apply: (total: string, breakdown: string) => void;
}) {
  const [rows, set] = useState<Row[]>([empty()]);
  const balances = rows.map((r) => paise(r.due) - paise(r.paid));
  const total = balances.reduce((a, b) => a + b, 0);
  const valid =
    rows.every((r, i) => /^\d{4}-\d{2}$/.test(r.month) && balances[i] >= 0) &&
    new Set(rows.map((r) => r.month)).size === rows.length &&
    total > 0;
  return (
    <details>
      <summary>Calculate unpaid salary · optional</summary>
      <p>
        Enter one row per month in rupees. Use 0 for a month with no payment.
        Applying replaces the amount and monthly breakdown.
      </p>
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-2 gap-x-2">
          {(["month", "due", "paid"] as const).map((k, j) => (
            <label key={k} className={j === 0 ? "col-span-2" : ""}>
              {["Month", "Salary due", "Amount paid"][j]}
              <input
                type={j === 0 ? "month" : "text"}
                inputMode={j === 0 ? undefined : "decimal"}
                value={row[k]}
                onChange={(e) =>
                  set(
                    rows.map((r, n) =>
                      n === i ? { ...r, [k]: e.target.value } : r,
                    ),
                  )
                }
              />
            </label>
          ))}
          {rows.length > 1 && (
            <button
              className="col-span-2 mb-3"
              type="button"
              onClick={() => set(rows.filter((_, n) => n !== i))}
            >
              Remove row {i + 1}
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        disabled={rows.length >= 36}
        onClick={() => set([...rows, empty()])}
      >
        Add month
      </button>
      <p aria-live="polite">
        {valid
          ? "Outstanding: " + money(total)
          : "Use unique months and a positive balance. Paid amounts cannot exceed salary due."}
      </p>
      <button
        type="button"
        disabled={!valid}
        onClick={() =>
          apply(
            money(total),
            rows
              .map(
                (r, i) =>
                  r.month +
                  " | Due " +
                  money(paise(r.due)) +
                  " | Paid " +
                  money(paise(r.paid)) +
                  " | Balance " +
                  money(balances[i]),
              )
              .join("\n"),
          )
        }
      >
        Apply calculation
      </button>
    </details>
  );
}
