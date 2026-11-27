// Deal Lantern's hand-in program (Node 22, standard library only).
//
// The entry is the site in this directory's app/ folder: plain static files
// a browser opens at app/index.html, with the deals held in the site's own
// data.js and nothing loaded over the network. This program's only job is to
// hand that site in: it copies app/ and screenshots/ from beside this file
// into the output directory and writes output/dossier.json with the vendored
// make.fun dossier library, so the judge can read the screenshots, the first
// load's files and bytes, and the site's source.
//
// The grader runs this program twice in a fresh container with no network and
// a read-only copy of this directory; both runs must write the same bytes.
// Outside that container, MAKEFUN_OUTPUT_DIR stands in for /output, so a
// local check is: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// vendor/makefun-frontend.ts must stay exactly as the kit shipped it: the
// scorer rebuilds the dossier with its own copy and compares the two byte
// for byte, so do not edit anything under vendor/.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The site itself, then the screenshots beside it. Both are copied whole;
// nothing is generated, renamed or left out.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
const shotsOut = join(outputDir, 'screenshots');
mkdirSync(shotsOut, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), shotsOut, { recursive: true });
}

// The dossier, written with the scorer's own caps: the text is capped at
// 160 KiB, at most 4 screenshots of at most 256 KiB each, and app/ is held
// to 993 files and directories and 16 MiB in all.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

// A one-line summary on stdout, so a local run shows what was handed in.
// Stdout is not part of /output, so this cannot change the entry's bytes.
console.log(`Deal Lantern handed in: app/ + ${existsSync(join(repoRoot, 'screenshots')) ? 'screenshots/' : 'no screenshots'} -> ${outputDir} (dossier.json ${dossier.length} bytes)`);
