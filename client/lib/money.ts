/**
 * Money — INTEGER cents everywhere in the client (Phase B Step 1c).
 *
 * Units (do not mix):
 * - Money is INTEGER cents internally: 2433 means £24.33. Every money
 *   field on every client type (Bill, InventoryItem.price, Vaccination
 *   cost/adminFee/total, InsurancePolicy deductible/annualLimit, …) is
 *   cents. Conversion to display decimals happens ONLY at render, via
 *   formatCents / formatMoney below.
 * - Percents are INTEGER hundredths of a percent internally: 750 means
 *   7.50%. Same rule — formatPercent only at render.
 *
 * Wire boundary (the server, Step 1b, converts at ITS boundary):
 * - The server SENDS cents/hundredths (raw DB integers) and EXPECTS
 *   decimals back (its toCents does Math.round(n * 100), its
 *   toPctHundredths does Math.round(n * 100)). Sending raw cents would
 *   store 100x. So storage.ts converts cents -> decimal with fromCents /
 *   fromPctHundredths on every send, and coerces reads with toCentsInt.
 *   No other file talks money to the server.
 * - EXCEPTION: JSON columns the server stores verbatim (procedureItems
 *   price, prescription medications price) are sent as cents and read
 *   back as cents — storage.ts does NOT convert those.
 *
 * All arithmetic here is exact integer math on cents. toCents parses
 * decimal text digit-by-digit (never parseFloat / n * 100 on a double),
 * so "24.33" -> 2433 exactly and "24.335" rounds half-up to 2434.
 * There is intentionally no .toFixed() in this file.
 */

/** Parse a decimal amount ("24.33", 24.33, "£24.33") to integer cents, round half-up. */
export function toCents(value: string | number | null | undefined, fallback = 0): number {
  if (value === null || value === undefined) return fallback;
  let text: string;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return fallback;
    text = String(value);
  } else {
    text = String(value).trim();
  }
  if (!text) return fallback;
  // Tolerate a currency symbol / thousands separators typed or pasted in.
  text = text.replace(/[£$,\s]/g, '');
  if (!text) return fallback;
  const match = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(text);
  if (!match) {
    // Exponent form (e.g. 1e+21 from String(huge number)) — fall back to
    // the double path; money magnitudes never reach this branch.
    const num = Number(text);
    return Number.isFinite(num) ? Math.round(num * 100) : fallback;
  }
  const sign = match[1] === '-' ? -1 : 1;
  const whole = match[2] || '0';
  const frac = match[3] || '';
  const centsPart = (frac + '00').slice(0, 2);
  let cents = parseInt(whole, 10) * 100 + parseInt(centsPart, 10);
  // Round half-up on the third fractional digit (and beyond: any extra
  // digit >= 5 rounds up only via the third digit's half-up rule applied
  // to the remainder — "24.335" -> 2434, "24.334" -> 2433).
  if (frac.length > 2) {
    const rest = frac.slice(2);
    if (rest[0] >= '5') cents += 1;
  }
  return sign * cents;
}

/** Coerce a value that is ALREADY integer cents (server read) to a safe integer. */
export function toCentsInt(value: unknown, fallback = 0): number {
  if (value === null || value === undefined) return fallback;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.trunc(num);
}

/** Integer cents -> decimal number for the API wire (server expects decimals). */
export function fromCents(cents: number | null | undefined, fallback = 0): number {
  const c = toCentsInt(cents, fallback);
  // Build the decimal string from integer arithmetic, then convert once:
  // Number("24.33") is the nearest double to 24.33, and the server's
  // Math.round(n * 100) recovers exactly 2433.
  return Number(formatCents(c));
}

/** Format integer cents as a decimal string with exactly 2 places: 2433 -> "24.33". */
export function formatCents(cents: number | null | undefined, fallback = 0): string {
  const c = toCentsInt(cents, fallback);
  const sign = c < 0 ? '-' : '';
  const abs = Math.abs(c);
  const whole = Math.trunc(abs / 100);
  const frac = abs % 100;
  return `${sign}${whole}.${frac < 10 ? '0' : ''}${frac}`;
}

/** Format integer cents with a currency symbol: 2433 -> "£ 24.33". */
export function formatMoney(cents: number | null | undefined, currency = '£'): string {
  return `${currency} ${formatCents(cents)}`;
}

/** Parse a decimal percent ("7.5", 7.5) to INTEGER hundredths: 7.5 -> 750. */
export function toPctHundredths(value: string | number | null | undefined, fallback = 0): number {
  return toCents(value, fallback);
}

/** INTEGER hundredths -> decimal percent for the API wire: 750 -> 7.5. */
export function fromPctHundredths(hundredths: number | null | undefined, fallback = 0): number {
  return fromCents(hundredths, fallback);
}

/**
 * Format INTEGER hundredths as a percent string, trimming trailing zeros:
 * 1000 -> "10", 750 -> "7.5", 755 -> "7.55". The "%" is left to the caller.
 */
export function formatPercent(hundredths: number | null | undefined, fallback = 0): string {
  const text = formatCents(hundredths, fallback);
  return text.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
}

/** Round-half-up percent of an integer-cent amount, in cents: percentOf(2433, 1000) -> 243. */
export function percentOf(amountCents: number | null | undefined, pctHundredths: number | null | undefined): number {
  const amount = toCentsInt(amountCents);
  const pct = toCentsInt(pctHundredths);
  if (amount === 0 || pct === 0) return 0;
  return Math.round((amount * pct) / 10000);
}

// ---------------------------------------------------------------------------
// Wire converters (client cents -> server decimals). Used ONLY by storage.ts.
// Every converter copies its input and converts ONLY the fields that are
// present (partial updates stay partial). Fields the server stores verbatim
// as JSON (procedureItems[].price, medications[].price) are NOT converted.
// ---------------------------------------------------------------------------

type AnyRecord = Record<string, any>;

const MONEY_KEYS = [
  'subtotal',
  'discount',
  'discountAmount',
  'tax',
  'taxAmount',
  'total',
  'paidAmount',
  'balanceAmount',
  'insuranceClaimAmount',
  'lineTotal',
  'unitPrice',
] as const;

const PERCENT_KEYS = ['discountPercent', 'taxPercent', 'insuranceCoveragePercent'] as const;

function convertMoneyFields(obj: AnyRecord): AnyRecord {
  const out: AnyRecord = { ...obj };
  for (const key of MONEY_KEYS) {
    if (out[key] !== undefined && out[key] !== null) out[key] = fromCents(out[key]);
  }
  for (const key of PERCENT_KEYS) {
    if (out[key] !== undefined && out[key] !== null) out[key] = fromPctHundredths(out[key]);
  }
  return out;
}

function convertLineItems(items: unknown): unknown {
  if (!Array.isArray(items)) return items;
  return items.map((item: any) => (item && typeof item === 'object' ? convertMoneyFields(item) : item));
}

/** Bill / estimate / walk-in invoice / walk-in estimate payload: cents -> wire decimals. */
export function toWireBill(bill: AnyRecord): AnyRecord {
  const out = convertMoneyFields(bill);
  if (Array.isArray(out.items)) out.items = convertLineItems(out.items);
  // PaymentEntry amounts inside `payments` are cents too.
  if (Array.isArray(out.payments)) {
    out.payments = out.payments.map((p: any) =>
      p && typeof p === 'object' && p.amount !== undefined && p.amount !== null
        ? { ...p, amount: fromCents(p.amount) }
        : p,
    );
  }
  return out;
}

/** Vaccination payload: top-level money + items[].cost are decimals on the wire. */
export function toWireVaccination(v: AnyRecord): AnyRecord {
  const out: AnyRecord = { ...v };
  for (const key of ['cost', 'adminFee', 'total'] as const) {
    if (out[key] !== undefined && out[key] !== null) out[key] = fromCents(out[key]);
  }
  if (Array.isArray(out.items)) {
    out.items = out.items.map((item: any) =>
      item && typeof item === 'object' && item.cost !== undefined && item.cost !== null
        ? { ...item, cost: fromCents(item.cost) }
        : item,
    );
  }
  return out;
}

/** Deworming payload: top-level money + items[].cost are decimals on the wire. */
export function toWireDeworming(d: AnyRecord): AnyRecord {
  const out: AnyRecord = { ...d };
  for (const key of ['cost', 'adminFee'] as const) {
    if (out[key] !== undefined && out[key] !== null) out[key] = fromCents(out[key]);
  }
  if (Array.isArray(out.items)) {
    out.items = out.items.map((item: any) =>
      item && typeof item === 'object' && item.cost !== undefined && item.cost !== null
        ? { ...item, cost: fromCents(item.cost) }
        : item,
    );
  }
  return out;
}

/** Inventory item payload: price is a decimal on the wire. */
export function toWireInventoryItem(item: AnyRecord): AnyRecord {
  const out: AnyRecord = { ...item };
  if (out.price !== undefined && out.price !== null) out.price = fromCents(out.price);
  return out;
}

/** Insurance policy payload: money decimals, co-pay decimal percent on the wire. */
export function toWireInsurancePolicy(policy: AnyRecord): AnyRecord {
  const out: AnyRecord = { ...policy };
  for (const key of ['deductibleAmount', 'annualLimit'] as const) {
    if (out[key] !== undefined && out[key] !== null) out[key] = fromCents(out[key]);
  }
  if (out.coPayPercentage !== undefined && out.coPayPercentage !== null) {
    out.coPayPercentage = fromPctHundredths(out.coPayPercentage);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Read normalizers (server cents/hundredths -> client integer cents/hundredths).
// The server returns raw DB integers; coerce defensively (a stray decimal
// string would otherwise poison every display downstream).
// ---------------------------------------------------------------------------

/** Coerce the money/percent fields of a bill-shaped row (GET responses) to integer cents/hundredths. */
export function normalizeBillMoney(bill: AnyRecord): AnyRecord {
  const out: AnyRecord = { ...bill };
  for (const key of MONEY_KEYS) {
    if (out[key] !== undefined && out[key] !== null) out[key] = toCentsInt(out[key]);
  }
  for (const key of PERCENT_KEYS) {
    if (out[key] !== undefined && out[key] !== null) out[key] = toCentsInt(out[key]);
  }
  if (Array.isArray(out.items)) {
    out.items = out.items.map((item: any) =>
      item && typeof item === 'object' ? normalizeBillMoney(item) : item,
    );
  }
  if (Array.isArray(out.payments)) {
    out.payments = out.payments.map((p: any) =>
      p && typeof p === 'object' && p.amount !== undefined && p.amount !== null
        ? { ...p, amount: toCentsInt(p.amount) }
        : p,
    );
  }
  return out;
}
