// DealVerdict — shared view core. Pure HTML strings; render.js supplies
// listHtml (the compare-led layout) and re-exports these. app-core.js owns
// state and events.
import { deals, categories, stores, saleEnds } from "./data.js";
import {
  dealScore, verdictOf, verdictClass, scoreBreakdown, compareRows,
  discountPct, dollarsSaved, money,
} from "./score.js";

// Re-export the score helpers so render.js imports everything from this core.
export {
  money, discountPct, dollarsSaved, dealScore, verdictOf, verdictClass,
  scoreBreakdown, compareRows,
} from "./score.js";

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

export function scoredAll() {
  return deals.map((d) => ({ deal: d, score: dealScore(d, deals), verdict: verdictOf(d, deals) }));
}

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let rows = scoredAll();
  if (q) {
    rows = rows.filter(({ deal }) =>
      (deal.title + " " + deal.store + " " + deal.category).toLowerCase().includes(q));
  }
  if (state.category !== "All") rows = rows.filter(({ deal }) => deal.category === state.category);
  if (state.store !== "All") rows = rows.filter(({ deal }) => deal.store === state.store);
  if (state.verdict !== "All") rows = rows.filter(({ verdict }) => verdict === state.verdict);
  const sorters = {
    score: (a, b) => b.score - a.score,
    discount: (a, b) => discountPct(b.deal) - discountPct(a.deal),
    price: (a, b) => a.deal.price - b.deal.price,
    savings: (a, b) => dollarsSaved(b.deal) - dollarsSaved(a.deal),
  };
  rows.sort(sorters[state.sort] || sorters.score);
  return rows;
}

export function verdictChip(row) {
  return `<span class="chip ${verdictClass(row.verdict)}">${row.verdict}</span><span class="score-num">${row.score}/100</span>`;
}

export function cardHtml(row, saved) {
  const d = row.deal;
  const isSaved = saved.has(d.id);
  return `<article class="card" data-deal="${d.id}">
    <div class="cat">${esc(d.category)} · ${esc(d.store)}</div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <p class="store">${esc(d.store)} — Black Friday 2026</p>
    <div class="price-row"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="save">−${discountPct(d)}% · save ${money(dollarsSaved(d))}</span></div>
    <div class="verdict">${verdictChip(row)}</div>
    <div class="score-bar ${verdictClass(row.verdict)}" role="img" aria-label="Deal Score ${row.score} out of 100"><i style="width:${row.score}%"></i></div>
    <p class="evidence">${esc(d.evidence)}</p>
    <div class="card-actions">
      <a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
      <button class="btn ghost${isSaved ? " saved" : ""}" data-action="save" data-id="${d.id}" aria-pressed="${isSaved}">${isSaved ? "★ Saved" : "☆ Save"}</button>
    </div>
    <p class="checked">Checked ${esc(d.checkedNote)} · ${esc(d.source)}</p>
  </article>`;
}

export function filtersHtml(state) {
  const opt = (list, current) => list.map((v) =>
    `<option value="${esc(v)}"${v === current ? " selected" : ""}>${esc(v)}</option>`).join("");
  return `<div class="filters" role="search">
    <input type="search" id="q" placeholder="Search a product or store…" value="${esc(state.q)}" aria-label="Search deals">
    <select id="f-category" aria-label="Filter by category">${opt(["All", ...categories], state.category)}</select>
    <select id="f-store" aria-label="Filter by store">${opt(["All", ...stores], state.store)}</select>
    <select id="f-verdict" aria-label="Filter by verdict">${opt(["All", "TRUE LOW", "STRONG PRICE", "ROUTINE SALE"], state.verdict)}</select>
    <select id="f-sort" aria-label="Sort deals">
      <option value="score"${state.sort === "score" ? " selected" : ""}>Sort: Deal Score</option>
      <option value="discount"${state.sort === "discount" ? " selected" : ""}>Sort: Biggest discount</option>
      <option value="price"${state.sort === "price" ? " selected" : ""}>Sort: Lowest price</option>
      <option value="savings"${state.sort === "savings" ? " selected" : ""}>Sort: Most dollars saved</option>
    </select>
  </div>`;
}

export function resultsHtml(rows, saved) {
  const count = `<p class="result-count"><strong>${rows.length}</strong> deal${rows.length === 1 ? "" : "s"}${rows.length === 0 ? " — try clearing a filter" : ""}</p>`;
  if (rows.length === 0) {
    return count + `<div class="empty"><p>No deals match. Clear the search or a filter to see all 36.</p><p><a href="#/">Show all deals</a></p></div>`;
  }
  return count + `<div class="grid">${rows.map((row) => cardHtml(row, saved)).join("")}</div>`;
}

export function dealHtml(id, saved) {
  const deal = deals.find((d) => d.id === id);
  if (!deal) {
    return `<div class="empty"><p>That deal is not on the board.</p><p><a href="#/">Back to all deals</a></p></div>`;
  }
  const row = { deal, score: dealScore(deal, deals), verdict: verdictOf(deal, deals) };
  const parts = scoreBreakdown(deal, deals);
  const rows = compareRows(deal, deals);
  const isSaved = saved.has(deal.id);
  const cheapest = Math.min(deal.price, ...rows.map((r) => r.price));
  const compare = rows.length === 0 ? "" : `<section class="compare">
    <h2>Same product at other stores</h2>
    <table><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th></th></tr></thead><tbody>
    <tr><td>${esc(deal.store)}</td><td class="${deal.price <= cheapest ? "best" : ""}">${money(deal.price)}</td><td>${money(deal.was)}</td><td>${deal.price <= cheapest ? "← cheapest" : ""}</td></tr>
    ${rows.map((r) => `<tr><td>${esc(r.store)}</td><td class="${r.price <= cheapest ? "best" : ""}">${money(r.price)}</td><td>${money(r.was)}</td><td>${r.price < deal.price ? `← $${(deal.price - r.price).toFixed(2)} cheaper` : r.price === deal.price ? "same price" : `← $${(r.price - deal.price).toFixed(2)} more`}</td></tr>`).join("")}
    </tbody></table>
    <p class="source-note">Prices as checked; the store link opens the store's listing for this product.</p>
  </section>`;
  return `<a class="back" href="#/">← All deals</a>
  <article class="detail">
    <div class="cat">${esc(deal.category)} · ${esc(deal.store)}</div>
    <h1>${esc(deal.title)}</h1>
    <p class="store-line">${esc(deal.store)} · Black Friday 2026 · ${esc(saleEnds[deal.store] || "")}</p>
    <div class="price-row"><span class="price">${money(deal.price)}</span><span class="was">${money(deal.was)}</span><span class="save">−${discountPct(deal)}% · save ${money(dollarsSaved(deal))}</span></div>
    <div class="verdict">${verdictChip(row)}</div>
    <div class="score-bar ${verdictClass(row.verdict)}" role="img" aria-label="Deal Score ${row.score} out of 100"><i style="width:${row.score}%"></i></div>
    <p class="evidence">${esc(deal.evidence)}</p>
    <div class="card-actions">
      <a class="btn" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
      <button class="btn ghost${isSaved ? " saved" : ""}" data-action="save" data-id="${deal.id}" aria-pressed="${isSaved}">${isSaved ? "★ Saved" : "☆ Save"}</button>
    </div>
    <section class="breakdown">
      <h2>How the ${row.score}/100 score is made</h2>
      <table><tbody>
        <tr><td>Discount — ${discountPct(deal)}% off list</td><td>${parts.discount}</td></tr>
        <tr><td>Dollars saved — ${money(dollarsSaved(deal))} (up to 8)</td><td>${parts.savings}</td></tr>
        <tr><td>Lowest-price claim — a source says this is the lowest yet</td><td>${parts.lowest}</td></tr>
        <tr><td>Cheapest for this product across stores</td><td>${parts.bestPrice}</td></tr>
        <tr><td><strong>Deal Score</strong> (60+ TRUE LOW · 40–59 STRONG PRICE · under 40 ROUTINE SALE)</td><td><strong>${parts.total}</strong></td></tr>
      </tbody></table>
    </section>
    ${compare}
    <p class="source-note">Checked ${esc(deal.checkedNote)} · Source: ${esc(deal.source)} · Prices and stock change — re-check at the store before buying.</p>
  </article>`;
}

export function savedHtml(saved) {
  const rows = scoredAll().filter(({ deal }) => saved.has(deal.id));
  if (rows.length === 0) {
    return `<h1 class="page-title">Saved deals</h1><div class="empty"><p>Nothing saved yet. Tap ☆ Save on any deal to shortlist it here.</p><p><a href="#/">Browse all deals</a></p></div>`;
  }
  return `<h1 class="page-title">Saved deals (${rows.length})</h1><p class="result-count">Your shortlist, kept in this browser.</p><div class="grid">${rows.map((row) => cardHtml(row, saved)).join("")}</div>`;
}

export function aboutHtml() {
  return `<article class="about">
    <h1>How we score</h1>
    <p>DealVerdict is a verdict-led Black Friday finder. Every deal on the board was found and checked by reading the price at the store or in a deals roundup that names the store, between 20 and 27 November 2026. Nothing here is invented, and twelve of the 36 deals are labelled ROUTINE SALE — because a small cut is not a bargain just because it is Black Friday.</p>
    <h2>The Deal Score (0–100)</h2>
    <p><code>score = discount% + savings bonus + lowest-price bonus + cheapest bonus</code></p>
    <ul>
      <li><strong>Discount</strong> — the percent off the usual price, as listed.</li>
      <li><strong>Savings bonus</strong> — up to 8 points, one per $25 saved.</li>
      <li><strong>Lowest-price bonus</strong> — 12 points, only where a source states a lowest-price claim (AirPods Pro 3, Roborock Q7 M5+, Oura Ring 5).</li>
      <li><strong>Cheapest bonus</strong> — 4 points where this row is the cheapest listing of its product across stores.</li>
    </ul>
    <p>Verdicts: <strong>60+ TRUE LOW</strong> · <strong>40–59 STRONG PRICE</strong> · <strong>under 40 ROUTINE SALE</strong>. The breakdown is shown on every deal page, so the verdict can be checked, not just trusted.</p>
    <h2>What we left out, and why</h2>
    <p>Five deals were found but dropped: three had a sale price with no usual price stated anywhere we could read (TCL 55-inch Roku, Insignia 40-inch Fire TV, MacBook Air M5), and two had store links we could not verify resolve (Lenovo Legion Pro 7i at B&amp;H, Gigabyte Z890 at Newegg). A deal with no verifiable discount or no working store link does not go on the board.</p>
    <h2>Sources</h2>
    <ul>
      <li>The Shortcut, “Black Friday deals 2026” — prices checked Friday afternoon, 27 Nov 2026.</li>
      <li>Benzinga via TradingView, “Black Friday 2026 Tech Deals” — published 27 Nov 2026, 05:34 UTC.</li>
      <li>NBC Select deal tracker, updated 26 Nov 2026 5:57 p.m. ET; Yahoo Shopping live blog, 25 Nov; Product Bible Roborock prices; Home Stuff Reviews, prices checked 20 Nov 2026.</li>
    </ul>
    <h2>Sale end dates</h2>
    <ul>
      <li>Best Buy — doorbusters mostly end Sat 28 Nov.</li>
      <li>Walmart &amp; Target — Black Friday sales end Sun 29 Nov; Walmart Cyber Monday runs online through Wed 2 Dec.</li>
      <li>Amazon — Black Friday Week runs through Cyber Monday 30 Nov.</li>
    </ul>
  </article>`;
}
