/**
 * Currency conversion rates → TRY.
 *
 * Used to normalize App Store Connect proceeds (multiple currencies)
 * and Google Play estimated sales (buyer's currency) into a single TRY total.
 *
 * Rates are approximate; for accounting use the finalized monthly reports
 * which already arrive in the developer's payout currency.
 */

const TO_TRY: Record<string, number> = {
  TRY: 1, USD: 45, EUR: 49, GBP: 57, CAD: 33, AUD: 29,
  JPY: 0.30, SAR: 12, AED: 12.3, BRL: 8, KRW: 0.033, INR: 0.53,
  CLP: 0.045, PHP: 0.77, MXN: 2.6, SEK: 4.3, PLN: 11, NOK: 4.1,
  DKK: 6.6, CHF: 52, NZD: 27, SGD: 34, HKD: 5.8, TWD: 1.4,
  THB: 1.3, MYR: 10, IDR: 0.0028, ZAR: 2.4, CZK: 2.0, HUF: 0.12,
  ILS: 12, NGN: 0.028, COP: 0.011, PEN: 12, EGP: 0.9, VND: 0.0018,
  RON: 10, BGN: 25, HRK: 6.5, RUB: 0.48, UAH: 1.1, PKR: 0.16,
  BDT: 0.37, LKR: 0.15, QAR: 12.4, KWD: 147, BHD: 119, OMR: 117,
  GEL: 16, KZT: 0.09,
};

const FALLBACK_RATE = 38.5; // unknown currency → assume USD-ish

export function toTRY(amount: number, currency: string): number {
  const code = (currency ?? "").trim().toUpperCase();
  return amount * (TO_TRY[code] ?? FALLBACK_RATE);
}
