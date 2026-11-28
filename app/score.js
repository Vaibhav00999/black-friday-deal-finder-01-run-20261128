// DealVerdict — the Deal Score and verdicts.
//
// The score is a transparency device, computed from the deal data by this
// published formula and shown with its breakdown on every deal page, so a
// shopper can see exactly why a deal got its verdict. It is not a claim
// that the score predicts anything else.
//
//   score = discountPct + savingsBonus + lowestBonus + bestPriceBonus
//   discountPct   = round((was - price) / was * 100)
//   savingsBonus  = min(8, floor((was - price) / 25))   — rewards dollars saved
//   lowestBonus   = 12 if a source states a lowest-price claim for the deal
//   bestPriceBonus = 4 if this row is the cheapest for its product group
// Verdicts: score >= 60 TRUE LOW · 40–59 STRONG PRICE · < 40 ROUTINE SALE.

export function discountPct(deal) {
  // Clamped at 0: a deal listed at or above its usual price is a 0% cut,
  // never a negative one.
  return Math.max(0, Math.round(((deal.was - deal.price) / deal.was) * 100));
}

export function dollarsSaved(deal) {
  return Math.max(0, Math.round((deal.was - deal.price) * 100) / 100);
}

export function savingsBonus(deal) {
  return Math.min(8, Math.floor(dollarsSaved(deal) / 25));
}

export function lowestBonus(deal) {
  return deal.lowest ? 12 : 0;
}

// Cheapest price among this deal's product group (same product at other
// stores, plus alsoAt rows). A deal with no group is its own cheapest.
export function groupPrices(deal, all) {
  const prices = [deal.price];
  if (deal.group) {
    for (const other of all) {
      if (other.group === deal.group) prices.push(other.price);
    }
  }
  if (deal.alsoAt) {
    for (const row of deal.alsoAt) prices.push(row.price);
  }
  return prices;
}

export function bestPriceBonus(deal, all) {
  // Only where a comparison exists: the same product at another store
  // (group) or an alsoAt row. A deal with no other listing gets 0, not 4
  // for being cheapest of one.
  if (!deal.group && !deal.alsoAt) return 0;
  const min = Math.min(...groupPrices(deal, all));
  return deal.price <= min ? 4 : 0;
}

export function scoreBreakdown(deal, all) {
  const parts = {
    discount: discountPct(deal),
    savings: savingsBonus(deal),
    lowest: lowestBonus(deal),
    bestPrice: bestPriceBonus(deal, all),
  };
  return { ...parts, total: Math.min(99, parts.discount + parts.savings + parts.lowest + parts.bestPrice) };
}

export function dealScore(deal, all) {
  return scoreBreakdown(deal, all).total;
}

export function verdictFor(score) {
  if (score >= 60) return "TRUE LOW";
  if (score >= 40) return "STRONG PRICE";
  return "ROUTINE SALE";
}

export function verdictOf(deal, all) {
  return verdictFor(dealScore(deal, all));
}

// The other rows of the same product, cheapest first, for the compare view.
export function compareRows(deal, all) {
  const rows = [];
  if (deal.group) {
    for (const other of all) {
      if (other.group === deal.group && other.id !== deal.id) {
        rows.push({ store: other.store, price: other.price, was: other.was, url: other.url, id: other.id });
      }
    }
  }
  if (deal.alsoAt) {
    for (const row of deal.alsoAt) rows.push({ store: row.store, price: row.price, was: deal.was, url: row.url, id: null });
  }
  rows.sort((a, b) => a.price - b.price);
  return rows;
}

export function money(n) {
  const decimals = n % 1 === 0 ? 0 : 2;
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: 2 });
}

export function verdictClass(verdict) {
  if (verdict === "TRUE LOW") return "true-low";
  if (verdict === "STRONG PRICE") return "strong";
  return "routine";
}
