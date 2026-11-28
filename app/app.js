// DealVerdict — Compare-led. Wires the variant's views into the core:
// listHtml (compare tables first, then filters + grid) comes from
// render.js; deal, saved and about views come from render-core.js.
import { startApp } from "./app-core.js";
import { listHtml, dealHtml, savedHtml, aboutHtml, resultsHtml, applyFilters } from "./render.js";

startApp({ listHtml, dealHtml, savedHtml, aboutHtml, resultsHtml, applyFilters });
