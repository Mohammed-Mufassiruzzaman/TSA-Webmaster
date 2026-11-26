#!/usr/bin/env node
// Site assembler. Run:  node tools/build.mjs
//
// This is not a framework and has no dependencies. It reads the page files in
// src/pages, wraps each one in the shared header and footer from
// src/shell.mjs, and writes plain .html files into the repository root, where
// the web host serves them as-is. Edit a file in src/, run this, commit both.

import { readdir, mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pagesDir = join(root, "src", "pages");

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.name.endsWith(".mjs")) out.push(full);
  }
  return out.sort();
}

const files = await walk(pagesDir);
let count = 0;
const urls = [];

for (const file of files) {
  const mod = await import(pathToFileURL(file).href);
  const pages = Array.isArray(mod.default) ? mod.default : [mod.default];
  for (const { out, html } of pages) {
    const target = join(root, out);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html);
    count += 1;
    if (!out.startsWith("404")) urls.push("/" + out.replace(/index\.html$/, ""));
  }
}

console.log(`Built ${count} pages:`);
urls.sort().forEach((u) => console.log("  " + u));
