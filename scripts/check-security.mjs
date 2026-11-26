// Scans src/ and index.html for patterns that the strict CSP forbids and the security review rejects.
// Exits 1 with file:line for each finding. Run with: npm run check:security
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// CHECK_SECURITY_ROOT points the check at a fixture folder, so each rule can be tested. Normal runs leave it unset.
const ROOT = process.env.CHECK_SECURITY_ROOT
  ? resolve(process.env.CHECK_SECURITY_ROOT)
  : resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src')
const INDEX = join(ROOT, 'index.html')

const BANNED_MODULES = 'gsap|three|framer-motion|react-icons|@hugeicons|next-themes'

// Each rule has an id, a test(line) function that returns a boolean, and a message. Line rules run on every line.
const LINE_RULES = [
  { id: 'dangerouslySetInnerHTML', test: (l) => /dangerouslySetInnerHTML/.test(l), msg: 'dangerouslySetInnerHTML is forbidden' },
  { id: 'innerHTML', test: (l) => /\binnerHTML\b/.test(l), msg: 'innerHTML is forbidden, use DOM nodes or JSX' },
  { id: 'outerHTML', test: (l) => /\bouterHTML\b/.test(l), msg: 'outerHTML is forbidden' },
  { id: 'insertAdjacentHTML', test: (l) => /insertAdjacentHTML/.test(l), msg: 'insertAdjacentHTML is forbidden' },
  { id: 'document.write', test: (l) => /document\.write(ln)?\s*\(/.test(l), msg: 'document.write is forbidden' },
  { id: 'eval', test: (l) => /(?<![\w.$])eval\s*\(/.test(l), msg: 'eval is forbidden' },
  { id: 'new Function', test: (l) => /\bnew\s+Function\s*\(/.test(l), msg: 'new Function is forbidden' },
  {
    id: 'string setTimeout',
    test: (l) => /setTimeout\(\s*['"`]/.test(l),
    msg: 'setTimeout with a string is forbidden, pass a function',
  },
  {
    id: 'style element',
    test: (l) => /createElement\(\s*['"`]style['"`]\s*\)/.test(l),
    msg: 'Creating a <style> element at runtime is forbidden',
  },
  {
    id: 'banned module',
    test: (l) => new RegExp(`(?:from\\s+|import\\s*\\(\\s*|import\\s+|require\\s*\\(\\s*)['"\`](?:${BANNED_MODULES})(?:/[^'"\`]*)?['"\`]`).test(l),
    msg: `Forbidden library import (${BANNED_MODULES.replace(/\|/g, ', ')})`,
  },
  {
    id: 'http URL',
    test: (l) => /http:\/\//.test(l) && !/^\s*\/\/\s*Adapted from /.test(l),
    msg: 'http:// URLs are forbidden in src',
  },
  // Plain https:// text (citation defaults, lesson copy) and ordinary links are allowed. The rule
  // blocks anything the browser would fetch or load from another origin.
  {
    id: 'network API',
    test: (l) => /(?<![\w.$])fetch\s*\(|\bXMLHttpRequest\b|new\s+(?:WebSocket|EventSource)\b|\bsendBeacon\s*\(/.test(l),
    msg: 'fetch, XHR, WebSocket, EventSource and sendBeacon are forbidden (the course code makes no requests)',
  },
  {
    id: 'remote import',
    test: (l) => /(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)['"`]\s*(?:https?:)?\/\//.test(l),
    msg: 'Importing a module from a remote URL is forbidden',
  },
  {
    id: 'remote resource attribute',
    test: (l) => /\b(?:src|srcSet|poster|data|action|formAction|srcDoc)\s*=\s*\{?\s*['"`]\s*(?:https?:)?\/\//.test(l),
    msg: 'src and similar attributes must point to this site (remote or protocol-relative URLs are forbidden)',
  },
  {
    id: 'remote link',
    test: (l) => /<link\b[^>]*\bhref\s*=\s*\{?\s*['"`]\s*(?:https?:)?\/\//.test(l),
    msg: '<link href> must point to this site (remote stylesheets and fonts are forbidden)',
  },
  {
    id: 'remote CSS url()',
    test: (l) => /url\(\s*['"]?\s*(?:https?:)?\/\//.test(l),
    msg: 'CSS url() must not point to a remote host (use url(#id) for SVG or a file in this site)',
  },
  {
    id: 'remote @import',
    test: (l) => /@import\s+(?:url\()?\s*['"]?\s*(?:https?:)?\/\//.test(l),
    msg: '@import must not load a remote stylesheet',
  },
]

const HTML_TAG_RULES_TSX = [
  { id: '<style> tag', test: (l) => /<style[\s>]/.test(l), msg: 'Inline <style> is forbidden in tsx files' },
]

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (/\.(ts|tsx|css)$/.test(name) && !name.endsWith('.d.ts')) out.push(full)
  }
  return out
}

const findings = []
const report = (file, line, id, msg, text) => {
  findings.push(`${relative(ROOT, file)}:${line}: [${id}] ${msg}\n    ${text.trim()}`)
}

for (const file of walk(SRC)) {
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((text, i) => {
    for (const rule of LINE_RULES) if (rule.test(text)) report(file, i + 1, rule.id, rule.msg, text)
    if (file.endsWith('.tsx')) {
      for (const rule of HTML_TAG_RULES_TSX) if (rule.test(text)) report(file, i + 1, rule.id, rule.msg, text)
    }
  })

  // A target="_blank" link needs noopener in the same tag. The tag can span several lines.
  const source = lines.join('\n')
  const blank = /target\s*=\s*\{?\s*['"`]_blank['"`]\s*\}?/g
  let m
  while ((m = blank.exec(source))) {
    const open = source.lastIndexOf('<', m.index)
    const close = source.indexOf('>', m.index)
    const tag = open >= 0 && close >= 0 ? source.slice(open, close + 1) : ''
    if (!/noopener/.test(tag)) {
      const line = source.slice(0, m.index).split('\n').length
      report(file, line, 'target _blank', 'target="_blank" needs rel="noopener noreferrer"', lines[line - 1] ?? '')
    }
  }
}

// index.html: no inline script, no style attributes, no inline <style>.
const html = readFileSync(INDEX, 'utf8').split('\n')
html.forEach((text, i) => {
  if (/<script\b(?![^>]*\ssrc\s*=)[^>]*>/i.test(text)) report(INDEX, i + 1, 'inline script', 'Inline <script> is forbidden in index.html', text)
  if (/<style[\s>]/i.test(text)) report(INDEX, i + 1, 'inline style', 'Inline <style> is forbidden in index.html', text)
  if (/\sstyle\s*=/i.test(text)) report(INDEX, i + 1, 'style attribute', 'style="" attributes are forbidden in index.html', text)
  if (/http:\/\//.test(text)) report(INDEX, i + 1, 'http URL', 'http:// URLs are forbidden in index.html', text)
  if (/<script\b[^>]*\ssrc\s*=\s*['"]\s*(?:https?:)?\/\//i.test(text)) report(INDEX, i + 1, 'remote script', 'index.html must not load scripts from a remote URL', text)
  if (/<link\b[^>]*\bhref\s*=\s*['"]\s*(?:https?:)?\/\//i.test(text)) report(INDEX, i + 1, 'remote link', 'index.html must not load stylesheets or fonts from a remote URL', text)
})

if (findings.length) {
  console.error(findings.join('\n'))
  console.error(`\ncheck:security failed with ${findings.length} finding(s).`)
  process.exit(1)
}
console.log('check:security passed: no forbidden patterns in src/ or index.html.')
