import type { GoldApiResponse } from "./goldapi";

/**
 * What the calculator needs from a quote. One helper for every page: six pages
 * built this object by hand and left out 22K, so the calculator showed 0 for it.
 */
export type CalculatorQuote = {
  price: number;
  ts: number;
  price_gram_24k: number;
  price_gram_22k: number;
  price_gram_21k: number;
  price_gram_18k: number;
  price_gram_14k: number;
};

export function calculatorQuote(s: GoldApiResponse | null | undefined): CalculatorQuote {
  return {
    price: s?.price ?? 0,
    ts: s?.timestamp ?? 0,
    price_gram_24k: s?.price_gram_24k ?? 0,
    price_gram_22k: s?.price_gram_22k ?? 0,
    price_gram_21k: s?.price_gram_21k ?? 0,
    price_gram_18k: s?.price_gram_18k ?? 0,
    price_gram_14k: s?.price_gram_14k ?? 0,
  };
}
