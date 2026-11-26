// Renders the two TSA PDFs from the HTML working copies in docs/pdf/ into public/docs/.
//
// Run: node scripts/build-pdfs.mjs
//
// Each HTML file is printed with headless Chromium through Playwright, on US Letter paper,
// with background colors on. The script then counts the pages in each PDF and fails if the
// student copyright checklist is not exactly one page, or if the reflection is over four pages.
//
// No npm dependencies are added. Playwright is taken from this project if it is installed there,
// and otherwise from the shared tools folder in /opt/node-tools. If the default Chromium cannot
// start, the script tries the browser at /opt/pw-browsers/chromium.

import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE_DIR = join(ROOT, 'docs', 'pdf')
const OUT_DIR = join(ROOT, 'public', 'docs')
const FALLBACK_PLAYWRIGHT = '/opt/node-tools/node_modules/playwright/index.mjs'
const FALLBACK_CHROMIUM = '/opt/pw-browsers/chromium'

// The two documents and their page limits. exact: the page count must equal maxPages.
const DOCUMENTS = [
  { name: 'student-copyright-checklist', maxPages: 1, exact: true },
  { name: 'resources-and-ai-reflection', maxPages: 4, exact: false },
]

// Find Playwright: this project first, then the shared tools folder.
async function loadPlaywright() {
  try {
    const require = createRequire(join(ROOT, 'package.json'))
    return require('playwright')
  } catch {
    // Not installed in this project. Try the shared folder below.
  }
  if (existsSync(FALLBACK_PLAYWRIGHT)) {
    const mod = await import(pathToFileURL(FALLBACK_PLAYWRIGHT).href)
    return mod.chromium ? mod : mod.default
  }
  throw new Error('Playwright is not installed. Run npm ci, or install it in /opt/node-tools.')
}

// Start Chromium with the default browser first, then with the fallback binary.
async function launchBrowser(playwright) {
  try {
    return await playwright.chromium.launch()
  } catch (error) {
    if (!existsSync(FALLBACK_CHROMIUM)) throw error
    console.warn(`Default Chromium did not start. Trying ${FALLBACK_CHROMIUM}.`)
    return playwright.chromium.launch({ executablePath: FALLBACK_CHROMIUM })
  }
}

// Each page in a PDF is one /Type /Page object. The page tree (/Type /Pages) is not counted.
function countPages(pdfBytes) {
  const text = pdfBytes.toString('latin1')
  return (text.match(/\/Type\s*\/Page(?![a-zA-Z])/g) ?? []).length
}

async function renderDocument(browser, doc) {
  const source = join(SOURCE_DIR, `${doc.name}.html`)
  const target = join(OUT_DIR, `${doc.name}.pdf`)
  const page = await browser.newPage()
  try {
    await page.goto(pathToFileURL(source).href, { waitUntil: 'load' })
    // Wait for the Geist fonts so the PDF does not use a fallback face.
    await page.evaluate(() => document.fonts.ready)
    await page.emulateMedia({ media: 'print' })
    await page.pdf({
      path: target,
      format: 'Letter',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    })
  } finally {
    await page.close()
  }
  return target
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true })
  const playwright = await loadPlaywright()
  const browser = await launchBrowser(playwright)
  const failures = []
  try {
    for (const doc of DOCUMENTS) {
      const file = await renderDocument(browser, doc)
      const pages = countPages(readFileSync(file))
      const bytes = statSync(file).size
      const ok = doc.exact ? pages === doc.maxPages : pages <= doc.maxPages
      const rule = doc.exact ? `exactly ${doc.maxPages}` : `at most ${doc.maxPages}`
      console.log(`${doc.name}.pdf: ${pages} page(s), ${bytes} bytes, need ${rule}: ${ok ? 'OK' : 'FAIL'}`)
      if (!ok) failures.push(`${doc.name}.pdf has ${pages} page(s), needs ${rule}`)
    }
  } finally {
    await browser.close()
  }
  if (failures.length) {
    throw new Error(`PDF check failed:\n- ${failures.join('\n- ')}`)
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
