// DealVerdict — the entry program (Node 22, standard library only).
//
// The site is the static files under app/ beside this file: a browser opens
// app/index.html and uses it offline, no network, no build step. This
// program hands the site in: it copies app/ and screenshots/ into the
// output directory and writes /output/dossier.json with buildDossier from
// the vendored make.fun library, so the judge reads the same site the
// shopper uses.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Where this file lives, and where the grader wants the hand-in.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The dossier caps are the scorer's own (reference/gate.json): at most 4
// screenshots, each at most 256 KiB; app/ at most 993 files and 16 MiB in
// all; the text cap keeps the judge's view of the source inside 160 KiB.
const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
  const shotsDir = join(outputDir, "screenshots");
  mkdirSync(shotsDir, { recursive: true });
  if (existsSync(join(repoRoot, "screenshots"))) {
    cpSync(join(repoRoot, "screenshots"), shotsDir, { recursive: true });
  }
  const dossier = buildDossier(outputDir, dossierOptions);
  const dossierPath = join(outputDir, "dossier.json");
  writeFileSync(dossierPath, dossier);
  // Fail loudly if the dossier came out empty — a silent empty hand-in
  // would be graded as nothing.
  if (dossier.length === 0) throw new Error("dossier.json is empty");
}

handIn();
