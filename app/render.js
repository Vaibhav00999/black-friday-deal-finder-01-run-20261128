// DealVerdict — Compare-led. The list view opens with a comparison table
// for each product sold at several stores, then the filters and the grid.
// All other views come from the core.
import { deals } from "./data.js";
import {
  filtersHtml, resultsHtml, applyFilters, esc, money, compareRows,
} from "./render-core.js";

export * from "./render-core.js";

const groupNames = {
  "airpods-pro-3": "Apple AirPods Pro 3",
  "dualsense": "PlayStation DualSense controller",
  "macbook-neo": "Apple MacBook Neo",
  "dyson-v9": "Dyson V9 Motorbar cordless vacuum",
};

export function compareSectionHtml() {
  const groups = Object.keys(groupNames);
  const cards = groups.map((group) => {
    const members = deals.filter((d) => d.group === group);
    const first = members[0];
    const rows = compareRows(first, deals);
    const all = [{ store: first.store, price: first.price, was: first.was, url: first.url, id: first.id }, ...rows];
    all.sort((a, b) => a.price - b.price);
    const cheapest = all[0].price;
    const storeWord = all.length === 1 ? "store" : "stores";
    const trs = all.map((r) => {
      const gap = r.price - cheapest;
      return `<tr><td>${esc(r.store)}</td><td class="${r.price === cheapest ? "best" : ""}">${money(r.price)}</td><td>${money(r.was)}</td><td>${r.price === cheapest ? "← cheapest" : `<span class="gap">+$${gap.toFixed(2)}</span>`}</td></tr>`;
    }).join("");
    return `<div class="compare-card">
      <h3><a href="#/deal/${first.id}">${esc(groupNames[group])}</a> <span style="font-weight:400;color:var(--muted);font-size:14px">· ${all.length} ${storeWord}</span></h3>
      <table><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th></th></tr></thead><tbody>${trs}</tbody></table>
    </div>`;
  }).join("");
  return `<section class="compare-section">
    <h2>Same product, every store — the price gap before you buy</h2>
    <p>Four products are listed at two or more stores. The cheapest row is flagged; the rest show exactly how much more they cost.</p>
    <div class="compare-grid">${cards}</div>
  </section>`;
}

export function listHtml(state, saved) {
  return compareSectionHtml() + filtersHtml(state) + `<div id="results">${resultsHtml(applyFilters(state), saved)}</div>`;
}
