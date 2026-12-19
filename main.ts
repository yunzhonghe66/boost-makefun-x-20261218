// Validator + copier for the boost-x-daily-20261218-2000 entry.
//
// The grader expects a POSTS.json naming the quote posts this entry
// hands in. This program reads that file from the bot directory,
// sanity-checks its shape, and drops a copy into the output
// directory. Anything malformed aborts with a message on stderr and
// a non-zero exit code so a bad list never reaches the grader.
// Only the Node standard library is used; nothing here touches the
// network.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDirectory = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postsFile = join(botDirectory, 'POSTS.json');

function fail(reason: string): never {
  console.error(`POSTS.json rejected: ${reason}`);
  process.exit(1);
}

// Load and parse the file first; a missing or broken JSON document
// is the most common way this entry could be misconfigured.
let document: unknown;
try {
  document = JSON.parse(readFileSync(postsFile, 'utf8'));
} catch (problem) {
  fail(`could not be read or parsed (${(problem as Error).message})`);
}

const entries = (document as { posts?: unknown }).posts;

// The bounty allows between one and four quote posts.
if (!Array.isArray(entries) || entries.length < 1 || entries.length > 4) {
  fail('expected a "posts" array holding between one and four URLs');
}

// Every entry must be a canonical x.com status link.
const statusLink = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const entry of entries) {
  if (typeof entry !== 'string' || !statusLink.test(entry)) {
    fail(`"${String(entry)}" is not an X status URL`);
  }
}
const urls = entries as string[];

// The same post must not be handed in twice.
if (new Set(urls).size !== urls.length) {
  fail('the same post URL appears more than once');
}

// All quotes have to come from one public account, so the handle
// segment of every URL must agree (case-insensitively).
const handles = new Set(urls.map((url) => url.split('/')[3].toLowerCase()));
if (handles.size !== 1) {
  fail('posts come from more than one X account');
}

// Everything checks out: publish the list for the grader.
mkdirSync(outputDirectory, { recursive: true });
const destination = join(outputDirectory, 'POSTS.json');
copyFileSync(postsFile, destination);
console.log(`validated ${urls.length} post(s); copied POSTS.json to ${destination}`);
