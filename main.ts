// Entry for boost-x-daily-20261218-2000.
// Reads POSTS.json beside the program, validates that it names one to
// four distinct X post URLs from a single account, then copies the file
// into the output directory for the grader. Standard library only, no
// network access.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const sourcePath = join(botDir, 'POSTS.json');

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(sourcePath, 'utf8'));
} catch (error) {
  console.error(`cannot read POSTS.json: ${(error as Error).message}`);
  process.exit(1);
}

const posts = (parsed as { posts?: unknown }).posts;
const postUrl = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  console.error('POSTS.json must name between one and four posts');
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !postUrl.test(post)) {
    console.error(`not an X post URL: ${String(post)}`);
    process.exit(1);
  }
}
if (new Set(posts).size !== posts.length) {
  console.error('POSTS.json lists a post twice');
  process.exit(1);
}
const handles = new Set(posts.map((post) => (post as string).split('/')[3].toLowerCase()));
if (handles.size !== 1) {
  console.error('POSTS.json posts must all come from one X account');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, 'POSTS.json'));
console.log(`ok: ${posts.length} post(s) written to ${join(outputDir, 'POSTS.json')}`);
