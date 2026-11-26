// Converts the legacy lesson sources into src/content/lessons/**.
//
// How it works (no content is retyped by hand):
// 1. Copies legacy/src/pages/{foundations,toolkit,ethics}.mjs into a work folder, next to a fake
//    shell.mjs whose helpers capture their arguments and return marker tags.
// 2. Imports the copies, so every lesson body comes out as an HTML string with markers in it.
// 3. Parses each body with htmlparser2 and prints it as JSX. Activities and quizzes become their
//    React components with props taken from the captured arguments.
// 4. Checks every page against the legacy DOM: element counts and the text of the page, with
//    whitespace removed, must match exactly. Any loss stops the run with an error.
//
// Run: node scripts/convert-legacy.mjs
// Env: CONVERT_WORK (scratch folder for the copies), HTMLPARSER2_DIR (htmlparser2 package folder).

import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SCRATCH = '/tmp/claude-0/-home-user-TSA-Webmaster/bcf93008-6f22-59dd-bd22-70670b10d2bf/scratchpad/agents/content'
const WORK = process.env.CONVERT_WORK ?? join(SCRATCH, 'convert')
const PARSER_DIR = process.env.HTMLPARSER2_DIR ?? join(SCRATCH, 'conv/node_modules/htmlparser2')
const LEGACY_PAGES = join(ROOT, 'legacy/src/pages')
const LEGACY_NEXT_WORD = join(ROOT, 'legacy/site/assets/js/activities/next-word.js')
const OUT = join(ROOT, 'src/content/lessons')

const require = createRequire(import.meta.url)
if (!existsSync(join(PARSER_DIR, 'package.json'))) {
  throw new Error(`htmlparser2 not found at ${PARSER_DIR}. Run: npm install --prefix <scratch>/conv htmlparser2@9.1.0`)
}
const { parseDocument } = require(PARSER_DIR)
const PARSE_OPTS = { decodeEntities: true, lowerCaseAttributeNames: true, recognizeSelfClosing: true }

const PAGES = ['foundations', 'toolkit', 'ethics']

// ---- 1. Fake shell: capturing versions of the legacy helpers ----------------------------------
const FAKE_SHELL = `
export const REG = { activities: [], quick: [], checkpoints: [] };
export const esc = (s) => String(s);
export const ARROW = "";
export const cover = () => "";
export const page = () => "";
export const MODULES = [];
export const STEPS = [];
export const XP = { activity: 30, question: 10, lesson: 20, checkpointQuestion: 15, checkpointPass: 30, tryIt: 10 };
export function q(text, options, answer, why) { return { text, options, answer, why }; }
export function activity(opts) {
  REG.activities.push(opts);
  return '<x-activity data-i="' + (REG.activities.length - 1) + '"></x-activity>';
}
export function quickCheck(key, questions) {
  REG.quick.push({ key, questions });
  return '<x-quickcheck data-i="' + (REG.quick.length - 1) + '"></x-quickcheck>';
}
export function checkpoint(moduleId, questions) {
  REG.checkpoints.push({ moduleId, questions });
  return '<x-checkpoint data-i="' + (REG.checkpoints.length - 1) + '"></x-checkpoint>';
}
export function lessonPage({ key, description, body, sources = [] }) {
  return JSON.stringify({ key, description, body, sources });
}
`

function patchSource(name, src) {
  if (name === 'foundations') {
    // The legacy file counts practice sentences from the next-word demo file. Give it the same number.
    const corpus = readFileSync(LEGACY_NEXT_WORD, 'utf8').match(/const CORPUS = `([^`]*)`/)[1]
    const count = (corpus.match(/ \./g) || []).length
    const readExpr = 'readFileSync(new URL("../../assets/js/activities/next-word.js", import.meta.url), "utf8")'
    if (!src.includes(readExpr)) throw new Error('foundations: demo read expression not found')
    src = src.replace(readExpr, '""')
    const line = /^const sentenceCount = .*$/m
    if (!line.test(src)) throw new Error('foundations: sentenceCount line not found')
    src = src.replace(line, `const sentenceCount = ${count};`)
  }
  if (name === 'ethics') {
    const block = /const citeBuilder = `[\s\S]*?`;\n/
    if (!block.test(src)) throw new Error('ethics: citeBuilder constant not found')
    src = src.replace(block, 'const citeBuilder = `<x-cite></x-cite>`;\n')
  }
  return src
}

rmSync(WORK, { recursive: true, force: true })
mkdirSync(join(WORK, 'pages'), { recursive: true })
writeFileSync(join(WORK, 'shell.mjs'), FAKE_SHELL)
for (const name of PAGES) {
  const src = readFileSync(join(LEGACY_PAGES, `${name}.mjs`), 'utf8')
  writeFileSync(join(WORK, 'pages', `${name}.mjs`), patchSource(name, src))
}

// ---- 2. Import the copies; collect every lesson page -------------------------------------------
const shell = await import(pathToFileURL(join(WORK, 'shell.mjs')).href)
const REG = shell.REG
const pages = []
for (const name of PAGES) {
  const mod = await import(pathToFileURL(join(WORK, 'pages', `${name}.mjs`)).href)
  for (const entry of mod.default) pages.push(JSON.parse(entry.html))
}

// ---- 3. HTML to JSX ---------------------------------------------------------------------------
const BLOCK = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th',
  'div', 'aside', 'section', 'article', 'nav', 'blockquote', 'figure', 'figcaption', 'dl', 'dt', 'dd',
  'caption', 'header', 'footer', 'main', 'details', 'summary', 'pre', 'hr',
])
// Parents whose whitespace-only text is layout, not content.
const STRUCT = new Set(['ul', 'ol', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'div', 'aside', 'section', 'article', 'nav', 'blockquote', 'figure', 'dl', 'root'])
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const ATTR_MAP = {
  class: 'className', for: 'htmlFor', colspan: 'colSpan', rowspan: 'rowSpan', tabindex: 'tabIndex',
  autocomplete: 'autoComplete', maxlength: 'maxLength', readonly: 'readOnly', spellcheck: 'spellCheck',
  srcset: 'srcSet', autofocus: 'autoFocus', novalidate: 'noValidate',
}
const BOOL_ATTRS = new Set(['hidden', 'checked', 'disabled', 'required', 'readonly', 'multiple', 'selected', 'open', 'autofocus', 'novalidate'])
// Legacy class names that change meaning in React. null drops the class.
const CLASS_MAP = {
  p: { big: 'lead' },
  div: { 'table-scroll': 'table-wrap' },
  table: { cmp: null },
}
const ACTIVITY_COMPONENT = {
  sorter: 'Sorter', 'label-lab': 'LabelLab', 'next-word': 'NextWord',
  'prompt-lab': 'PromptLab', 'claim-check': 'ClaimCheck', 'bias-lab': 'BiasLab',
}

const ind = (n) => '  '.repeat(n)
const isEl = (n) => n.type === 'tag' || n.type === 'script' || n.type === 'style'
const isContent = (n) => n.type === 'text' || isEl(n)
const collapse = (s) => s.replace(/\s+/g, ' ').trim()
const jsxText = (t) => t.replace(/[{}<>&]/g, (c) => `{${JSON.stringify(c)}}`)
const classes = (el) => (el.attribs.class ?? '').split(/\s+/).filter(Boolean)

function hasMarkup(nodes) {
  return nodes.some((n) => isEl(n) || (n.children && hasMarkup(n.children)))
}
function textOf(nodes) {
  return nodes.map((n) => (n.type === 'text' ? n.data : n.children ? textOf(n.children) : '')).join('')
}
// Plain text from a snippet that must contain no markup (titles, hints, labels).
function plainStr(s, where) {
  const nodes = parseDocument(s, PARSE_OPTS).children
  if (hasMarkup(nodes)) throw new Error(`${where}: markup found where plain text is required: ${s.slice(0, 80)}`)
  return collapse(textOf(nodes))
}
// Recursively plain-text every string in a data object (sorter items, prompt parts, claims).
function plainDeep(v, where) {
  if (typeof v === 'string') return plainStr(v, where)
  if (Array.isArray(v)) return v.map((x) => plainDeep(x, where))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plainDeep(x, where)]))
  return v
}

function attrString(el, className) {
  let s = className ? ` className="${className}"` : ''
  for (const [k, v] of Object.entries(el.attribs)) {
    if (k === 'class') continue
    const name = ATTR_MAP[k] ?? k
    if (!/^[A-Za-z_:][\w:.-]*$/.test(name)) throw new Error(`bad attribute name ${k}`)
    if (v === '' && BOOL_ATTRS.has(k)) s += ` ${name}`
    else if (/^[^"{}<>&\\]*$/.test(v)) s += ` ${name}="${v}"`
    else s += ` ${name}={${JSON.stringify(v)}}`
  }
  return s
}

function newCtx() {
  return {
    used: new Set(), tokens: [], counts: {},
    quizLegacyTokens: [], quizLegacyCounts: {}, quizTokens: [], quizCounts: {},
  }
}
const count = (ctx, key) => {
  ctx.counts[key] = (ctx.counts[key] ?? 0) + 1
}

function renderChildren(nodes, parentName, indent, ctx) {
  const kids = nodes.filter(isContent)
  const structural = STRUCT.has(parentName)
  const block = BLOCK.has(parentName)
  let out = ''
  kids.forEach((n, i) => {
    if (n.type === 'text') {
      let t = n.data.replace(/\s+/g, ' ')
      if (structural) t = t.trim()
      else if (block) {
        if (i === 0) t = t.replace(/^ /, '')
        if (i === kids.length - 1) t = t.replace(/ $/, '')
      }
      if (!t) return
      ctx.tokens.push(t)
      out += jsxText(t)
      return
    }
    const s = renderElement(n, indent, ctx)
    out += BLOCK.has(n.name) || n.name.startsWith('x-') ? `\n${ind(indent)}${s}` : s
  })
  return out
}

function stripSlash(href) {
  return href.length > 1 ? href.replace(/\/(?=#|$)/, '') : href
}

function renderLink(el, indent, ctx) {
  const href = el.attribs.href ?? ''
  const inner = renderChildren(el.children, 'span', indent + 1, ctx)
  if (classes(el).includes('term')) {
    const m = href.match(/^\/glossary\/?#(.+)$/)
    if (!m) throw new Error(`term link without a glossary hash: ${href}`)
    ctx.used.add('Term')
    count(ctx, 'Term')
    return `<Term id={${JSON.stringify(m[1])}}>${inner}</Term>`
  }
  if (href.startsWith('/')) {
    ctx.used.add('Link')
    count(ctx, 'Link')
    return `<Link to={${JSON.stringify(stripSlash(href))}}>${inner}</Link>`
  }
  count(ctx, 'a')
  const ext = /^https?:\/\//.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''
  return `<a href={${JSON.stringify(href)}}${ext}>${inner}</a>`
}

function renderNote(el, indent, ctx) {
  const kids = el.children.filter(isContent)
  const idx = kids.findIndex((n) => n.type === 'tag' && n.name === 'p' && classes(n).includes('note__title'))
  if (idx < 0) throw new Error('note without a note__title')
  const title = plainStr(textOf(kids[idx].children), 'note title')
  ctx.tokens.push(collapse(textOf(kids[idx].children)))
  ctx.used.add('Note')
  count(ctx, 'Note')
  const rest = kids.filter((_, i) => i !== idx)
  const inner = renderChildren(rest, 'div', indent + 1, ctx)
  const body = inner.includes('\n') ? `${inner}\n${ind(indent)}` : inner
  return `<Note title={${JSON.stringify(title)}}>${body}</Note>`
}

function renderElement(el, indent, ctx) {
  const name = el.name
  if (name.startsWith('x-')) return renderMarker(el, indent, ctx)
  if (name === 'a') return renderLink(el, indent, ctx)
  if (name === 'div' && classes(el).includes('note')) return renderNote(el, indent, ctx)

  let className
  for (const c of classes(el)) {
    const mapped = CLASS_MAP[name]?.[c]
    if (mapped === undefined) {
      if (c === 'term') throw new Error('term class on a non-link')
      // Unknown class: keep it, and the report shows it.
      ctx.unknownClasses = [...(ctx.unknownClasses ?? []), `${name}.${c}`]
      className = c
    } else if (mapped !== null) className = mapped
  }
  count(ctx, name)
  const open = `<${name}${attrString(el, className)}`
  if (VOID.has(name)) return `${open} />`
  const inner = renderChildren(el.children, name, indent + 1, ctx)
  if (!inner) return `${open}></${name}>`
  if (!inner.includes('\n')) return `${open}>${inner}</${name}>`
  return `${open}>${inner}\n${ind(indent)}</${name}>`
}

// Quiz text, options and explanations: plain text as a string, markup as a JSX fragment.
function toNode(s, ctx, indent) {
  const nodes = parseDocument(s, PARSE_OPTS).children
  const legacyText = collapse(textOf(nodes))
  ctx.quizLegacyTokens.push(legacyText)
  for (const [k, v] of Object.entries(legacyCounts(nodes))) ctx.quizLegacyCounts[k] = (ctx.quizLegacyCounts[k] ?? 0) + v
  if (!hasMarkup(nodes)) {
    ctx.quizTokens.push(legacyText)
    return JSON.stringify(legacyText)
  }
  const sub = { used: ctx.used, tokens: [], counts: {}, quizLegacyTokens: [], quizLegacyCounts: {}, quizTokens: [], quizCounts: {} }
  const out = `<>${renderChildren(nodes, 'span', indent, sub)}</>`
  ctx.quizTokens.push(...sub.tokens)
  for (const [k, v] of Object.entries(sub.counts)) ctx.quizCounts[k] = (ctx.quizCounts[k] ?? 0) + v
  return out
}

function questionsJsx(questions, indent, ctx) {
  const pad = ind(indent)
  const items = questions.map((item) => {
    if (![0, 1, 2, 3].includes(item.answer)) throw new Error(`bad answer index ${item.answer}`)
    return [
      `${pad}  {`,
      `${pad}    text: ${toNode(item.text, ctx, indent + 2)},`,
      `${pad}    options: [${item.options.map((o) => toNode(o, ctx, indent + 3)).join(', ')}],`,
      `${pad}    answer: ${item.answer},`,
      `${pad}    why: ${toNode(item.why, ctx, indent + 2)},`,
      `${pad}  },`,
    ].join('\n')
  })
  return `[\n${items.join('\n')}\n${pad}]`
}

function indentJson(v, indent) {
  return JSON.stringify(v, null, 2).split('\n').join(`\n${ind(indent)}`)
}

function activityJsx(opts, indent, ctx) {
  const comp = ACTIVITY_COMPONENT[opts.type]
  if (!comp) throw new Error(`unknown activity type ${opts.type}`)
  ctx.used.add(comp)
  const where = `activity ${opts.lesson}`
  const pad = ind(indent + 1)
  const props = [
    `lessonKey={${JSON.stringify(opts.lesson)}}`,
    `title={${JSON.stringify(plainStr(opts.title, where))}}`,
    `hint={${JSON.stringify(plainStr(opts.hint, where))}}`,
  ]
  if (opts.data) props.push(`data={${indentJson(plainDeep(opts.data, where), indent + 2)}}`)
  const attrs = opts.attrs ?? ''
  const badge = attrs.match(/data-badge="([^"]+)"/)
  const miss = attrs.match(/data-badge-max-miss="(\d+)"/)
  if (badge) props.push(`badge={${JSON.stringify(badge[1])}}`)
  if (miss) props.push(`badgeMaxMiss={${miss[1]}}`)
  const rest = attrs.replace(/data-badge="[^"]+"/, '').replace(/data-badge-max-miss="\d+"/, '').trim()
  if (rest) throw new Error(`${where}: unhandled attrs ${rest}`)
  if (opts.type === 'sorter' && !opts.data) throw new Error(`${where}: sorter without data`)
  count(ctx, comp)
  return `<${comp}\n${props.map((p) => `${pad}${p}`).join('\n')}\n${ind(indent)}/>`
}

function renderMarker(el, indent, ctx) {
  const idx = Number(el.attribs['data-i'])
  const pad = ind(indent + 1)
  if (el.name === 'x-activity') return activityJsx(REG.activities[idx], indent, ctx)
  if (el.name === 'x-quickcheck') {
    const { key, questions } = REG.quick[idx]
    ctx.used.add('QuickCheck')
    count(ctx, 'QuickCheck')
    return `<QuickCheck\n${pad}lessonKey={${JSON.stringify(key)}}\n${pad}questions={${questionsJsx(questions, indent + 1, ctx)}}\n${ind(indent)}/>`
  }
  if (el.name === 'x-checkpoint') {
    const { moduleId, questions } = REG.checkpoints[idx]
    ctx.used.add('Checkpoint')
    count(ctx, 'Checkpoint')
    return `<Checkpoint\n${pad}moduleId={${JSON.stringify(moduleId)}}\n${pad}questions={${questionsJsx(questions, indent + 1, ctx)}}\n${ind(indent)}/>`
  }
  if (el.name === 'x-cite') {
    ctx.used.add('CiteBuilder')
    count(ctx, 'CiteBuilder')
    return '<CiteBuilder />'
  }
  throw new Error(`unknown marker ${el.name}`)
}

// Counts of the legacy DOM, keyed the same way the converter counts what it emits.
function legacyCounts(nodes, acc = {}) {
  for (const n of nodes) {
    if (!isEl(n)) continue
    let key = n.name
    const cls = classes(n)
    if (n.name === 'x-activity') key = ACTIVITY_COMPONENT[REG.activities[Number(n.attribs['data-i'])].type]
    else if (n.name === 'x-quickcheck') key = 'QuickCheck'
    else if (n.name === 'x-checkpoint') key = 'Checkpoint'
    else if (n.name === 'x-cite') key = 'CiteBuilder'
    else if (n.name.startsWith('x-')) key = null
    else if (n.name === 'p' && cls.includes('note__title')) key = null
    else if (n.name === 'div' && cls.includes('note')) key = 'Note'
    else if (n.name === 'a' && cls.includes('term')) key = 'Term'
    else if (n.name === 'a' && (n.attribs.href ?? '').startsWith('/')) key = 'Link'
    else if (n.name === 'a') key = 'a'
    if (key) acc[key] = (acc[key] ?? 0) + 1
    if (n.children) legacyCounts(n.children, acc)
  }
  return acc
}

function legacyTokens(nodes) {
  return collapse(textOf(nodes))
}

// Legacy prose per page, split where an activity or quiz sits. The browser check uses it to
// confirm every piece of text reaches the rendered page, in order.
const segments = {}
for (const page of pages) {
  const parts = page.body.split(/<x-[a-z]+[^>]*><\/x-[a-z]+>/)
  segments[page.key] = parts.map((part) => collapse(textOf(parseDocument(part, PARSE_OPTS).children)).replace(/\s+/g, '')).filter(Boolean)
}
writeFileSync(join(WORK, 'segments.json'), JSON.stringify(segments, null, 1))

// ---- 4. Write files ------------------------------------------------------------------------
const report = []
const lessonFiles = []
const IMPORT_ORDER = [
  ['react-router', ['Link']],
  ['@/components/ui/Term', ['Term']],
  ['@/components/ui/Note', ['Note']],
  ['@/components/activities', ['Sorter', 'LabelLab', 'NextWord', 'PromptLab', 'ClaimCheck', 'BiasLab', 'CiteBuilder']],
  ['@/components/quiz', ['QuickCheck', 'Checkpoint']],
]

for (const page of pages) {
  const [moduleId, lessonId] = page.key.split('/')
  const ctx = newCtx()
  const doc = parseDocument(page.body, PARSE_OPTS)

  const body = renderChildren(doc.children, 'root', 3, ctx)
  // Element counts: legacy vs emitted, per key. Quiz markup is checked in the same way below.
  const legacy = legacyCounts(doc.children)
  const emitted = ctx.counts
  const keys = new Set([...Object.keys(legacy), ...Object.keys(emitted)])
  const rows = [...keys].sort().map((k) => ({ key: k, legacy: legacy[k] ?? 0, emitted: emitted[k] ?? 0 }))
  const mismatch = rows.filter((r) => r.legacy !== r.emitted)
  // Text: the legacy body text and the emitted text, whitespace removed, must be identical.
  const legacyText = legacyTokens(doc.children).replace(/\s+/g, '')
  const emittedText = ctx.tokens.join('').replace(/\s+/g, '')
  const textOk = legacyText === emittedText

  // Quiz text and markup (questions, options, explanations): same checks.
  const quizLegacyText = ctx.quizLegacyTokens.join('').replace(/\s+/g, '')
  const quizEmittedText = ctx.quizTokens.join('').replace(/\s+/g, '')
  const quizTextOk = quizLegacyText === quizEmittedText
  const quizKeys = new Set([...Object.keys(ctx.quizLegacyCounts), ...Object.keys(ctx.quizCounts)])
  const quizRows = [...quizKeys].sort().map((k) => ({ key: k, legacy: ctx.quizLegacyCounts[k] ?? 0, emitted: ctx.quizCounts[k] ?? 0 }))
  const quizMismatch = quizRows.filter((r) => r.legacy !== r.emitted)

  report.push({
    key: page.key,
    elements: rows,
    mismatch,
    textOk,
    legacyChars: legacyText.length,
    emittedChars: emittedText.length,
    quiz: { textOk: quizTextOk, chars: quizLegacyText.length, rows: quizRows, mismatch: quizMismatch },
    unknownClasses: ctx.unknownClasses ?? [],
    questions: ctx.quizLegacyTokens.length,
    sources: page.sources.length,
  })
  if (mismatch.length || !textOk || quizMismatch.length || !quizTextOk) {
    throw new Error(`${page.key}: lost content. element mismatch ${JSON.stringify(mismatch)}, text equal: ${textOk}, quiz mismatch ${JSON.stringify(quizMismatch)}, quiz text equal: ${quizTextOk}`)
  }

  // The lesson's quizzes and activities come from its own markers, in document order.
  const sourcesTs = page.sources.map(([id, label]) => `  { id: ${JSON.stringify(id)}, label: ${JSON.stringify(plainStr(label, page.key))} },`)
  const imports = IMPORT_ORDER
    .map(([from, names]) => {
      const used = names.filter((n) => ctx.used.has(n))
      return used.length ? `import { ${used.join(', ')} } from '${from}'` : null
    })
    .filter(Boolean)
  // Term and Note are default exports.
  const fixedImports = imports
    .map((line) => line.replace(/^import \{ Term \} from/, "import Term from").replace(/^import \{ Note \} from/, "import Note from"))

  const file = `${fixedImports.join('\n')}
import type { LessonDef } from '@/content/types'

const description = ${JSON.stringify(plainStr(page.description, page.key))}

const sources: LessonDef['sources'] = [
${sourcesTs.join('\n')}
]

function Body() {
  return (
    <>${body}
    </>
  )
}

export const lesson: LessonDef = {
  key: ${JSON.stringify(page.key)},
  description,
  sources,
  Body,
}
`
  const path = join(OUT, moduleId, `${lessonId}.tsx`)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, file)
  lessonFiles.push({ key: page.key, path, lessonId, moduleId })
}

// Index: every step key to its lesson.
const indexLines = lessonFiles.map(
  (f) => `import { lesson as ${f.moduleId.replace(/-/g, '_')}_${f.lessonId.replace(/-/g, '_')} } from './${f.moduleId}/${f.lessonId}'`,
)
const mapLines = lessonFiles.map(
  (f) => `  ${JSON.stringify(f.key)}: ${f.moduleId.replace(/-/g, '_')}_${f.lessonId.replace(/-/g, '_')},`,
)
writeFileSync(
  join(OUT, 'index.ts'),
  `// Generated by scripts/convert-legacy.mjs. Maps each step key to its lesson.
import type { LessonDef } from '@/content/types'
${indexLines.join('\n')}

export const lessons: Record<string, LessonDef> = {
${mapLines.join('\n')}
}
`,
)

// Report: printed as a table so the check can be read at a glance.
for (const r of report) {
  console.log(`\n${r.key}  body text identical: ${r.textOk} (${r.legacyChars} chars)  quiz text identical: ${r.quiz.textOk} (${r.quiz.chars} chars, ${r.questions} quiz strings)  sources ${r.sources}`)
  console.log(r.elements.map((e) => `  ${e.key.padEnd(12)} legacy ${String(e.legacy).padStart(3)}  new ${String(e.emitted).padStart(3)}`).join('\n'))
  if (r.quiz.rows.length) console.log(`  quiz: ${r.quiz.rows.map((e) => `${e.key} ${e.legacy}/${e.emitted}`).join(', ')}`)
  if (r.unknownClasses.length) console.log(`  unknown classes kept: ${r.unknownClasses.join(', ')}`)
}
console.log(`\nWrote ${lessonFiles.length} lesson files and src/content/lessons/index.ts`)
