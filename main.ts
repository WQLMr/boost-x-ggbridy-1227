// Boost-X entry program (Node 22, standard library only).
//
// The real entry is the four quote posts on X named in POSTS.json; this
// program's only job is to hand that list to the grader. It reads POSTS.json
// from the repository root, checks it holds 1 to 4 well-formed X post
// addresses from the one account @ggbridy, and copies the file byte for byte
// into the output directory. It touches no network and no clock, so two runs
// write identical bytes. Outside the grader's container, MAKEFUN_BOT_DIR and
// MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_ADDRESS = /^https:\/\/(x|twitter)\.com\/ggbridy\/status\/\d+$/;

function fail(message: string): never {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail('not valid JSON');
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('expected a posts list of 1 to 4 addresses');
}
for (const post of posts) {
  if (typeof post !== 'string' || !POST_ADDRESS.test(post)) {
    fail(`not an @ggbridy post address: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  fail('duplicate post addresses');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw);
