// scripts/indexnow.mjs
// Tells IndexNow search engines (Bing and others) which addresses to read again. Run by hand after a
// deploy; the build does not run it. Without --send it only prints what it would post.
//   node scripts/indexnow.mjs [--send] [sitemap file or URL; default dist/sitemap.xml]

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = join(dirname(__filename), '..');
const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** The key is public by design: it is the name and the content of a .txt file at the site's root. */
export function findKey(publicDir = join(ROOT, 'public')) {
  const file = readdirSync(publicDir).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  if (!file) throw new Error(`no IndexNow key file in ${publicDir}`);
  return file.slice(0, -'.txt'.length);
}

export function buildPayload(sitemap, key) {
  const urlList = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
  if (urlList.length === 0) throw new Error('the sitemap lists no addresses');
  const { host, origin } = new URL(urlList[0]);
  return { host, key, keyLocation: `${origin}/${key}.txt`, urlList };
}

async function main(args) {
  const send = args.includes('--send');
  const source = args.find((arg) => !arg.startsWith('--')) ?? join(ROOT, 'dist', 'sitemap.xml');
  let sitemap;
  if (/^https?:\/\//.test(source)) {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`${source} answered ${response.status}`);
    sitemap = await response.text();
  } else {
    sitemap = readFileSync(source, 'utf8');
  }
  const payload = buildPayload(sitemap, findKey());

  if (!send) {
    console.log(`Dry run, nothing sent. POST ${ENDPOINT}`);
    console.log(JSON.stringify(payload, null, 2));
    return;
  }
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  console.log(`${payload.urlList.length} addresses sent: ${response.status} ${response.statusText}`);
  if (!response.ok) process.exit(1);
}

if (__filename === process.argv[1]) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`[indexnow] ${error.message}`);
    process.exit(1);
  });
}
