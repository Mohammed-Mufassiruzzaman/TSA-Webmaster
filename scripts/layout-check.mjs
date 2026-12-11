#!/usr/bin/env node
// Layout audit of every route at five widths against a built copy of the site (vite preview).
//
//   node scripts/layout-check.mjs                 motion on
//   node scripts/layout-check.mjs --reduced       reduced motion
//   BASE=http://127.0.0.1:4174 SHOTS=/some/dir AXE_PATH=/path/axe.min.js node scripts/layout-check.mjs
//
// Checks per route and width: horizontal overflow, broken images, zero-size visible content,
// text overflowing its box, tap targets under 44px at 390, duplicate ids, heading skips, missing
// alt text. axe-core (WCAG 2.2 AA) runs at 1440. Full-page screenshots at 1440 and 390.
// Exits 1 when any check finds a problem.
import { createRequire } from 'node:module'
import { readFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
function loadPlaywright() {
  for (const candidate of ['playwright', process.env.PLAYWRIGHT_DIR, '/opt/node-tools/node_modules/playwright'].filter(Boolean)) {
    try {
      return require(candidate)
    } catch {
      /* try the next location */
    }
  }
  throw new Error('Playwright not found. Install it or set PLAYWRIGHT_DIR.')
}
const { chromium } = loadPlaywright()

const REDUCED = process.argv.includes('--reduced') || process.env.REDUCED === '1'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4174'
const SHOTS = process.env.SHOTS ?? join(tmpdir(), 'unboxed-layout')
const WIDTHS = [320, 390, 768, 1024, 1440]
const SHOT_WIDTHS = [1440, 390]
const LESSON_ROUTES = [
  '/learn/foundations/what-is-ai',
  '/learn/foundations/how-machines-learn',
  '/learn/foundations/language-models',
  '/learn/toolkit/ai-tools',
  '/learn/toolkit/prompting',
  '/learn/toolkit/study-smarter',
  '/learn/ethics/academic-integrity',
  '/learn/ethics/bias-and-fairness',
  '/learn/ethics/privacy-and-truth',
]
const CHECKPOINT_ROUTES = ['/learn/foundations/checkpoint', '/learn/toolkit/checkpoint', '/learn/ethics/checkpoint']
const ROUTES = ['/', '/learn', ...LESSON_ROUTES, ...CHECKPOINT_ROUTES, '/progress', '/certificate', '/glossary', '/sources', '/nope']
// The first-visit intro would cover the page while the audit runs, so mark it as seen first.
const INTRO_KEY = 'unboxed:intro:v1'
function skipIntro(key) {
  try {
    localStorage.setItem(key, 'seen')
  } catch {
    /* storage blocked: nothing to skip */
  }
}
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

mkdirSync(SHOTS, { recursive: true })
const issues = []
const axeReports = []

function loadAxe() {
  const candidates = [process.env.AXE_PATH, join(tmpdir(), '..', 'axe.min.js')].filter(Boolean)
  for (const file of candidates) {
    try {
      return readFileSync(file, 'utf8')
    } catch {
      /* next */
    }
  }
  try {
    return readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
  } catch {
    throw new Error('axe-core not found. Set AXE_PATH to axe.min.js.')
  }
}

// Runs in the page. Returns problems found at the current viewport width.
function auditPage(mobile) {
  const vw = window.innerWidth
  const out = { overflow: [], broken: [], zeroSize: [], textOverflow: [], tapTargets: [], duplicateIds: [], headingSkips: [], missingAlt: [] }
  const sel = (el) => {
    if (el.id) return `#${el.id}`
    const cls = (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).slice(0, 2).join('.')
    return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}${el.textContent ? ` "${el.textContent.trim().slice(0, 40)}"` : ''}`
  }
  const clipped = (el) => {
    for (let a = el.parentElement; a; a = a.parentElement) {
      const o = getComputedStyle(a)
      if (['hidden', 'clip', 'auto', 'scroll'].includes(o.overflowX)) return true
    }
    return false
  }
  const hiddenByAria = (el) => Boolean(el.closest('[aria-hidden="true"]'))
  // An element counts as visible only when no ancestor hides it (collapsed menus, inert panels).
  const visible = (el) => {
    if (hiddenByAria(el) || el.closest('[hidden],[inert]')) return false
    for (let a = el; a; a = a.parentElement) {
      const cs = getComputedStyle(a)
      if (cs.display === 'none' || cs.visibility === 'hidden') return false
    }
    return true
  }

  // 1. Horizontal overflow
  const docOverflow = document.documentElement.scrollWidth - vw
  if (docOverflow > 0) out.overflow.push(`document scrollWidth exceeds viewport by ${docOverflow}px`)
  for (const el of document.body.querySelectorAll('*')) {
    if (!visible(el)) continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) continue
    if (r.right > vw + 1 && !clipped(el)) out.overflow.push(`${sel(el)} right edge at ${Math.round(r.right)}px`)
  }

  // 2. Broken images and missing alt
  for (const img of document.images) {
    if (img.getAttribute('src') && img.complete && img.naturalWidth === 0) out.broken.push(sel(img) + ` src=${img.getAttribute('src')}`)
    if (!img.hasAttribute('alt') && visible(img)) out.missingAlt.push(sel(img))
  }

  // 3. Zero-size visible content and text overflowing its box
  const content = 'h1,h2,h3,h4,h5,h6,p,a,button,label,li,dt,dd,figcaption,th,td,span,strong,em,output,legend'
  for (const el of document.body.querySelectorAll(content)) {
    if (!visible(el)) continue
    const text = el.textContent.trim()
    if (!text) continue
    const r = el.getBoundingClientRect()
    if ((r.width === 0 || r.height === 0) && !el.closest('svg') && !clipped(el) && !el.closest('.sr-only')) {
      out.zeroSize.push(sel(el))
    }
    const cs = getComputedStyle(el)
    if (cs.display !== 'inline' && cs.overflowX === 'visible' && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
      out.textOverflow.push(`${sel(el)} scrollWidth ${el.scrollWidth} > clientWidth ${el.clientWidth}`)
    }
  }

  // 4. Tap targets. The hit area is the element's box plus any absolutely positioned ::before/::after
  // that extends it (a transparent hit area, not visible). Every control needs 24px, at every width.
  // The main controls (header, home module links, module step tiles, activity buttons) need 44px at 390.
  // Inline links in running text are exempt, and so are native range sliders at the 44px rule.
  const MAIN_44 = 'header a[href], header button, section[aria-labelledby="modules-title"] a[href], #modules a[href], [data-activity="cite"] button'
  const hitRect = (el) => {
    const r = el.getBoundingClientRect()
    let left = r.left, top = r.top, right = r.right, bottom = r.bottom
    for (const pseudo of ['::before', '::after']) {
      const cs = getComputedStyle(el, pseudo)
      if (cs.position !== 'absolute' || cs.content === 'none' || cs.content === 'normal') continue
      const px = (v) => (v === 'auto' ? null : parseFloat(v))
      const t = px(cs.top), b = px(cs.bottom), l = px(cs.left), rt = px(cs.right)
      if (t === null && b === null) continue
      const pt = t === null ? top : r.top + t
      const pb = b === null ? bottom : r.bottom - b
      const pl = l === null ? left : r.left + l
      const pr = rt === null ? right : r.right - rt
      top = Math.min(top, pt); bottom = Math.max(bottom, pb)
      left = Math.min(left, pl); right = Math.max(right, pr)
    }
    return { width: right - left, height: bottom - top }
  }
  for (const el of document.body.querySelectorAll('a[href],button,input,select,textarea,[role="button"],[role="link"]')) {
    // Inline links inside text are exempt (WCAG 2.5.8 inline exception): the glossary terms and running-text links.
    if (!visible(el) || el.tagName === 'A' && getComputedStyle(el).display === 'inline') continue
    if (el.closest('.sr-only') || el.matches('input[type="radio"],input[type="checkbox"]')) continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) continue
    const hit = hitRect(el)
    const need = mobile && el.matches(MAIN_44) ? 44 : 24
    if (hit.height < need || hit.width < need) {
      // The 24px rule applies everywhere. The 44px rule applies only to the main controls at 390.
      if (need === 24 || el.matches(MAIN_44)) out.tapTargets.push(`${sel(el)} ${Math.round(hit.width)}x${Math.round(hit.height)} (need ${need})`)
    }
  }

  // 5. Duplicate ids
  const seen = new Map()
  for (const el of document.querySelectorAll('[id]')) seen.set(el.id, (seen.get(el.id) || 0) + 1)
  for (const [id, n] of seen) if (n > 1) out.duplicateIds.push(`#${id} x${n}`)

  // 6. Heading order
  let prev = 0
  for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
    if (!visible(h)) continue
    const level = Number(h.tagName[1])
    if (prev && level > prev + 1) out.headingSkips.push(`${sel(h)} is h${level} after h${prev}`)
    prev = level
  }
  return out
}

async function loadAndReveal(page, path) {
  const response = await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.evaluate(async () => {
    const step = Math.max(200, Math.round(window.innerHeight * 0.8))
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 60))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(700)
  return response
}

const slug = (route) => (route === '/' ? 'home' : route.replace(/^\//, '').replace(/\//g, '-'))

async function main() {
  const browser = await chromium.launch()
  console.log(`Layout check against ${BASE}, motion ${REDUCED ? 'REDUCED' : 'ON'}, shots in ${SHOTS}`)
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: REDUCED ? 'reduce' : 'no-preference',
    })
    const page = await context.newPage()
    await page.addInitScript(skipIntro, INTRO_KEY)
    const runtime = []
    page.on('pageerror', (e) => runtime.push(`pageerror: ${e.message}`))
    page.on('console', (m) => m.type() === 'error' && runtime.push(`console.error: ${m.text()}`))
    page.on('response', (r) => r.status() >= 400 && r.request().resourceType() !== 'image' && runtime.push(`HTTP ${r.status()} ${r.url()}`))
    for (const route of ROUTES) {
      const tag = `${route} @${width}`
      try {
        const response = await loadAndReveal(page, route)
        if (route === '/nope') {
          // vite preview serves index.html with status 200 for unknown paths. The Worker (serve-check.mjs)
          // sends the real 404, so here the rendered not-found page is the check.
          const shownNotFound = await page.getByRole('heading', { name: 'Nothing in this box' }).count()
          if (response?.status() !== 404 && !shownNotFound) issues.push({ tag, kind: 'not-found', detail: `expected 404, got ${response?.status()}` })
        } else if (!response || response.status() >= 400) {
          issues.push({ tag, kind: 'load', detail: `HTTP ${response?.status()}` })
        }
        const result = await page.evaluate(auditPage, width <= 390 ? true : false)
        for (const [kind, list] of Object.entries(result)) {
          for (const detail of list) issues.push({ tag, kind, detail })
        }
        if (SHOT_WIDTHS.includes(width)) {
          await page.screenshot({ path: join(SHOTS, `layout-${slug(route)}-${width}.png`), fullPage: true })
        }
      } catch (err) {
        issues.push({ tag, kind: 'crash', detail: String(err.message).split('\n')[0] })
      }
    }
    for (const r of [...new Set(runtime)]) issues.push({ tag: `all routes @${width}`, kind: 'runtime', detail: r })
    await context.close()
  }

  // axe-core at 1440, WCAG 2.2 AA
  const axeSource = loadAxe()
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: REDUCED ? 'reduce' : 'no-preference' })
  const page = await context.newPage()
  await page.addInitScript(skipIntro, INTRO_KEY)
  for (const route of ROUTES) {
    try {
      await loadAndReveal(page, route)
      await page.addScriptTag({ content: axeSource })
      const res = await page.evaluate(async (tags) => {
        const r = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } })
        return r.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          help: v.help,
          nodes: v.nodes.slice(0, 4).map((n) => n.target.join(' ')),
        }))
      }, AXE_TAGS)
      axeReports.push({ route, violations: res })
      for (const v of res) issues.push({ tag: `${route} @1440 axe`, kind: 'axe', detail: `${v.id} (${v.impact}) ${v.help}: ${v.nodes.join(' | ')}` })
    } catch (err) {
      issues.push({ tag: `${route} @1440 axe`, kind: 'crash', detail: String(err.message).split('\n')[0] })
    }
  }
  await browser.close()

  const byKind = {}
  for (const i of issues) byKind[i.kind] = (byKind[i.kind] || 0) + 1
  console.log(`\nRoutes: ${ROUTES.length}, widths: ${WIDTHS.join(', ')}, issues: ${issues.length}`)
  console.log('By kind:', JSON.stringify(byKind))
  for (const i of issues) console.log(`FAIL ${i.tag} [${i.kind}] ${i.detail}`)
  const clean = issues.length === 0
  console.log(clean ? 'RESULT: PASS' : 'RESULT: FAIL')
  process.exitCode = clean ? 0 : 1
}

main().catch((err) => {
  console.error('Layout check crashed:', err)
  process.exitCode = 1
})
