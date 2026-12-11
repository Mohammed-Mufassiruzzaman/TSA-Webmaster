#!/usr/bin/env node
// Full learner run against a built copy of the site (vite preview).
//
//   node scripts/e2e.mjs                 motion on
//   node scripts/e2e.mjs --reduced       reduced motion
//   BASE=http://127.0.0.1:4174 SHOTS=/some/dir node scripts/e2e.mjs
//
// Walks home teaser -> 9 lessons (every activity + quick check) -> 3 checkpoints ->
// glossary -> progress -> certificate -> hold-to-reset. Exits 1 on any failed step
// or any console error, page error, failed request or HTTP status >= 400.
import { createRequire } from 'node:module'
import { readFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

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

const args = process.argv.slice(2)
const REDUCED = args.includes('--reduced') || process.env.REDUCED === '1'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4174'
const SHOTS = process.env.SHOTS ?? join(tmpdir(), 'unboxed-e2e')
const STORAGE_KEY = 'unboxed:progress:v1'
const INTRO_KEY = 'unboxed:intro:v1'
const LESSONS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'lessons')
const MODULES = {
  foundations: ['what-is-ai', 'how-machines-learn', 'language-models'],
  toolkit: ['ai-tools', 'prompting', 'study-smarter'],
  ethics: ['academic-integrity', 'bias-and-fairness', 'privacy-and-truth'],
}
const LESSON_XP = 80
const CHECKPOINT_XP = 120
const TEASER_XP = 10
const TOTAL_XP = TEASER_XP + 9 * LESSON_XP + 3 * CHECKPOINT_XP // 1090

mkdirSync(SHOTS, { recursive: true })

const log = (...a) => console.log(...a)
const results = []
const runtimeErrors = []
const warnings = []
let page

function check(cond, message) {
  if (!cond) throw new Error(message)
}

// Lesson answer keys come from the lesson source, so the test does not depend on what the page shows.
function answerKeys(module, id) {
  const src = readFileSync(join(LESSONS_DIR, module, `${id}.tsx`), 'utf8')
  const unescape = (s) => JSON.parse(`"${s}"`)
  const items = [...src.matchAll(/"text":\s*"((?:[^"\\]|\\.)*)",\s*"bin":\s*"([^"]+)"/g)].map((m) => ({
    text: unescape(m[1]),
    bin: m[2],
  }))
  const claims = [...src.matchAll(/"text":\s*"((?:[^"\\]|\\.)*)",\s*"fake":\s*(true|false)/g)].map((m) => ({
    text: unescape(m[1]),
    fake: m[2] === 'true',
  }))
  return { items, claims }
}

async function step(name, fn) {
  try {
    const info = await fn()
    results.push({ name, ok: true })
    log(`PASS  ${name}${info ? `  | ${info}` : ''}`)
  } catch (err) {
    const message = String(err?.message ?? err).split('\n')[0]
    results.push({ name, ok: false, message })
    log(`FAIL  ${name}  :: ${message}`)
    const file = join(SHOTS, `fail-${results.length}.png`)
    await page?.screenshot({ path: file, fullPage: true }).catch(() => {})
    log(`      screenshot ${file} (${page?.url() ?? 'no page'})`)
  }
}

async function go(path) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(150)
}

async function readState() {
  return page.evaluate((key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || '{}')
    } catch {
      return {}
    }
  }, STORAGE_KEY)
}
const xp = async () => (await readState()).xp ?? 0

async function chipText() {
  return (await page.locator('[data-xp-chip]').first().textContent()).replace(/\s+/g, ' ').trim()
}

// Poll a condition for up to `ms`, so count-up numbers and state changes can settle.
async function until(fn, ms = 6000) {
  const end = Date.now() + ms
  let last
  while (Date.now() < end) {
    last = await fn()
    if (last) return last
    await page.waitForTimeout(100)
  }
  return last
}

// ----- Activity drivers. Each one plays its activity until the page reports it done.

const drivers = {
  async sorter(key, module, id) {
    const root = page.locator('[data-activity="sorter"]').first()
    const { items } = answerKeys(module, id)
    check(items.length > 0, `no sorter items parsed for ${key}`)
    for (const item of items) {
      await root.locator(`[data-bin="${item.bin}"]`).click()
      await root.locator('[data-sorter-next]').click()
    }
    const count = await root.locator('[data-sorter-count]').textContent()
    check(new RegExp(`${items.length} of ${items.length}`).test(count), `sorter summary says "${count.trim()}"`)
    check((await root.getAttribute('data-done')) === 'true', 'sorter not data-done after summary')
    return count.trim()
  },

  async 'label-lab'(key) {
    const root = page.locator('[data-activity="label-lab"]').first()
    let clicks = 0
    while (clicks < 40 && (await root.getAttribute('data-done')) !== 'true') {
      await root.locator('[data-lab-random]').click()
      clicks++
    }
    check((await root.getAttribute('data-done')) === 'true', `label lab not done after ${clicks} clicks`)
    return `${clicks} labels, accuracy ${(await root.locator('[data-lab-accuracy]').first().textContent()).trim()}`
  },

  async 'next-word'(key) {
    const root = page.locator('[data-activity="next-word"]').first()
    let clicks = 0
    while (clicks < 40 && (await root.getAttribute('data-done')) !== 'true') {
      const options = root.locator('[data-nw-option]')
      if ((await options.count()) > 0) {
        await options.first().click()
      } else {
        await root.locator('[data-nw-reset]').click()
      }
      clicks++
    }
    check((await root.getAttribute('data-done')) === 'true', `next word not done after ${clicks} clicks`)
    return `${clicks} clicks, sentence "${(await root.locator('[data-nw-sentence]').textContent()).trim()}"`
  },

  async 'prompt-lab'(key) {
    const root = page.locator('[data-activity="prompt-lab"]').first()
    const boxes = root.locator('[data-prompt-part]')
    const n = await boxes.count()
    check(n > 0, 'no prompt parts found')
    for (let i = 0; i < n; i++) await boxes.nth(i).check({ force: true })
    check((await root.getAttribute('data-done')) === 'true', 'prompt lab not done after all parts checked')
    return `${n} parts checked`
  },

  async 'claim-check'(key, module, id) {
    const root = page.locator('[data-activity="claim-check"]').first()
    const { claims } = answerKeys(module, id)
    const cards = root.locator('[data-claim]')
    check((await cards.count()) === claims.length, `claim count ${await cards.count()} on page, ${claims.length} in source`)
    for (let i = 0; i < claims.length; i++) {
      if (claims[i].fake) await cards.nth(i).click()
    }
    await root.locator('[data-claim-submit]').click()
    check((await root.getAttribute('data-done')) === 'true', 'claim check not done after submit')
    return `${claims.filter((c) => c.fake).length} fake flagged`
  },

  async 'bias-lab'() {
    const root = page.locator('[data-activity="bias-lab"]').first()
    await root.locator('input[data-bias-mix]').fill('50')
    await root.locator('input[data-bias-total]').fill('2000')
    const a = await root.locator('[data-bias-a]').textContent()
    const b = await root.locator('[data-bias-b]').textContent()
    check((await root.getAttribute('data-done')) === 'true', `bias lab not done at 50 / 2000 (a=${a}, b=${b})`)
    return `a=${a.trim()} b=${b.trim()}`
  },

  async cite() {
    const root = page.locator('[data-activity="cite"]').first()
    await page.locator('#cite-version').fill('GPT-5')
    const out = root.locator('[data-cite-out]')
    const text = await until(async () => {
      const t = (await out.textContent()).trim()
      return t.includes('GPT-5') ? t : ''
    })
    check(text, 'cite output does not show the version typed')
    return `output: ${text.replace(/\s+/g, ' ').slice(0, 120)}...`
  },
}

async function answerQuiz(root) {
  const qs = root.locator('[data-q]')
  const n = await qs.count()
  for (let i = 0; i < n; i++) {
    const answer = await qs.nth(i).getAttribute('data-answer')
    await qs.nth(i).scrollIntoViewIfNeeded()
    // The radio itself is a 1px visually hidden input, so click the visible option label.
    await qs.nth(i).locator(`label:has(input[value="${answer}"])`).click()
    check(await qs.nth(i).locator(`input[value="${answer}"]`).isChecked(), `question ${i + 1} did not select option ${answer}`)
  }
  return n
}

async function runLesson(module, id) {
  const key = `${module}/${id}`
  const before = await xp()
  await go(`/learn/${module}/${id}`)
  const kinds = await page.locator('[data-activity]').evaluateAll((els) => els.map((e) => e.getAttribute('data-activity')))
  await step(`lesson ${key} loads with activities`, async () => {
    check(kinds.length > 0, 'no [data-activity] on the page')
    return kinds.join(', ')
  })
  for (const kind of kinds) {
    const drive = drivers[kind]
    if (!drive) {
      await step(`lesson ${key} activity ${kind}`, () => {
        throw new Error(`no driver for activity "${kind}"`)
      })
      continue
    }
    await step(`lesson ${key} activity ${kind}`, () => drive(key, module, id))
  }
  await step(`lesson ${key} quick check`, async () => {
    const root = page.locator('[data-quiz="lesson"]').first()
    const n = await answerQuiz(root)
    check(n === 3, `expected 3 questions, found ${n}`)
    const foot = await until(async () => {
      const t = (await root.locator('[data-quiz-foot]').textContent()).replace(/\s+/g, ' ').trim()
      return /Answer every question correctly/.test(t) ? '' : t
    }, 3000)
    check(foot, 'quick check footer still asks for correct answers after all three were right')
    return `footer: "${foot.slice(0, 70)}"`
  })
  await step(`lesson ${key} XP +${LESSON_XP}`, async () => {
    const gained = (await xp()) - before
    check(gained === LESSON_XP, `lesson added ${gained} XP, expected ${LESSON_XP}`)
    return `+${gained}`
  })
}

async function runCheckpoint(module) {
  const key = `${module}/checkpoint`
  const before = await xp()
  await go(`/learn/${module}/checkpoint`)
  const root = page.locator('[data-quiz="checkpoint"]').first()
  await step(`${key} submit with no answers shows warning`, async () => {
    await root.locator('[data-checkpoint-submit]').click()
    const text = await root.textContent()
    check(/Answer every question first/.test(text), 'no "Answer every question first" message')
    return 'warning shown'
  })
  await step(`${key} answer all six and submit`, async () => {
    const n = await answerQuiz(root)
    check(n === 6, `expected 6 questions, found ${n}`)
    await root.locator('[data-checkpoint-submit]').click()
    const score = await until(async () => {
      const t = (await root.locator('[data-checkpoint-score]').textContent()).replace(/\s+/g, ' ').trim()
      return /6\s*\/\s*6/.test(t) ? t : ''
    })
    check(score, 'score never reached 6 / 6')
    return `score "${score}"`
  })
  await step(`${key} XP +${CHECKPOINT_XP}`, async () => {
    const gained = (await xp()) - before
    check(gained === CHECKPOINT_XP, `checkpoint added ${gained} XP, expected ${CHECKPOINT_XP}`)
    return `+${gained}`
  })
}

async function main() {
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: REDUCED ? 'reduce' : 'no-preference',
  })
  page = await context.newPage()
  // Skip the first-visit intro in every step except the one that tests it.
  await page.addInitScript((key) => {
    try {
      localStorage.setItem(key, 'seen')
    } catch {
      /* storage blocked: nothing to skip */
    }
  }, INTRO_KEY)
  page.setDefaultTimeout(8000)
  page.on('console', (m) => {
    if (m.type() === 'error') runtimeErrors.push(`console.error @ ${page.url()}: ${m.text()}`)
  })
  page.on('pageerror', (e) => runtimeErrors.push(`pageerror @ ${page.url()}: ${e.message}`))
  page.on('response', (r) => {
    if (r.status() >= 400) runtimeErrors.push(`HTTP ${r.status()} ${r.url()}`)
  })
  page.on('requestfailed', (r) => runtimeErrors.push(`request failed ${r.url()}: ${r.failure()?.errorText}`))

  log(`E2E against ${BASE}, motion ${REDUCED ? 'REDUCED' : 'ON'}, shots in ${SHOTS}`)

  // 0. Intro: plays once on the first visit, never under reduced motion. Uses a fresh context with no saved state.
  await step('intro plays once', async () => {
    const fresh = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: REDUCED ? 'reduce' : 'no-preference',
    })
    const first = await fresh.newPage()
    first.on('pageerror', (e) => runtimeErrors.push(`pageerror @ intro: ${e.message}`))
    try {
      const overlay = first.locator('[data-intro]')
      await first.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
      if (REDUCED) {
        await first.waitForTimeout(400)
        check((await overlay.count()) === 0, 'intro showed under reduced motion')
      } else {
        // The 3.2 s budget starts when the overlay appears: the app bundle takes a moment to mount on a cold load.
        const end = Date.now() + 3000
        while (Date.now() < end && (await overlay.count()) === 0) await first.waitForTimeout(50)
        check((await overlay.count()) > 0, 'intro overlay did not appear on the first visit')
        const shownAt = Date.now()
        await overlay.waitFor({ state: 'detached', timeout: 3200 })
        const shown = Date.now() - shownAt
        check(shown <= 3200, `intro still showing ${shown} ms after it appeared`)
      }
      await first.waitForLoadState('networkidle')
      check(await first.getByRole('heading', { level: 1, name: 'How AI works.' }).isVisible(), 'home headline not visible after intro')
      await first.reload({ waitUntil: 'networkidle' })
      await first.waitForTimeout(600)
      check((await overlay.count()) === 0, 'intro showed again on a later visit')
    } finally {
      await fresh.close()
    }
    return REDUCED ? 'off under reduced motion, not shown on reload' : 'shown, gone within 3.2 s, not shown on reload'
  })

  // 1. Home teaser
  await step('home teaser: four words give 10 XP', async () => {
    await go('/')
    const teaser = page.locator('[data-activity="next-word"]').first()
    for (let i = 0; i < 4; i++) await teaser.locator('[data-nw-option]').first().click()
    const got = await until(async () => (await xp()) === TEASER_XP, 3000)
    check(got, `XP is ${await xp()} after 4 words, expected ${TEASER_XP}`)
    return `chip "${await chipText()}"`
  })

  // 2 and 3. Lessons and checkpoints in order
  for (const [module, ids] of Object.entries(MODULES)) {
    for (const id of ids) await runLesson(module, id)
    await runCheckpoint(module)
  }

  // 4. Glossary
  await step('glossary: open ten terms, search "token", then "zzzz"', async () => {
    await go('/glossary')
    const toggles = page.locator('li[id] button[aria-expanded]')
    for (let i = 0; i < 10; i++) {
      await page.locator('li[id] button[aria-expanded="false"]').first().click()
    }
    check((await toggles.evaluateAll((els) => els.filter((e) => e.getAttribute('aria-expanded') === 'true').length)) >= 10, 'fewer than 10 terms opened')
    await page.locator('[data-glossary-search]').fill('token')
    const count = await page.getByText(/terms? match|of \d+ terms/).first().textContent()
    check(/\d+ of \d+ terms match/.test(count), `search count text is "${count}"`)
    await page.locator('[data-glossary-search]').fill('zzzz')
    await page.getByText('No term matches that search').waitFor()
    return `"${count.trim()}", then empty state`
  })

  // 5. Progress and certificate
  await step(`progress: ${TOTAL_XP} XP, 12 of 12 pins, certificate link`, async () => {
    await go('/progress')
    const total = await xp()
    check(total === TOTAL_XP, `progress XP is ${total}, expected ${TOTAL_XP}`)
    check(/12 of 12 earned/.test(await page.textContent('body')), 'pin wall does not say "12 of 12 earned"')
    check(await page.locator('a[href="/certificate"]').first().isVisible(), 'certificate link not visible')
    await page.screenshot({ path: join(SHOTS, `progress-${REDUCED ? 'reduced' : 'motion'}.png`), fullPage: true })
    return `chip "${await chipText()}"`
  })
  await step('certificate: typed name appears on the card', async () => {
    await go('/certificate')
    await page.locator('[data-cert-name]').fill('Jordan Rivera')
    await page.getByText('Jordan Rivera').first().waitFor()
    await page.screenshot({ path: join(SHOTS, `certificate-${REDUCED ? 'reduced' : 'motion'}.png`), fullPage: true })
    return 'name shown'
  })

  // 6. Reset by holding the button for two seconds
  await step('reset: hold for 2 seconds sets XP to 0', async () => {
    await go('/progress')
    const button = page.getByRole('button', { name: /Hold to reset progress/ })
    await button.scrollIntoViewIfNeeded()
    const box = await button.boundingBox()
    check(box, 'hold button has no box')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.waitForTimeout(2000)
    await page.mouse.up()
    const reset = await until(async () => (await xp()) === 0, 4000)
    check(reset, `XP is ${await xp()} after hold`)
    return `chip "${await chipText()}"`
  })

  await browser.close()

  const failed = results.filter((r) => !r.ok)
  log('')
  log(`Steps: ${results.length - failed.length} passed, ${failed.length} failed`)
  for (const w of [...new Set(warnings)]) log(`WARN  ${w}`)
  const errs = [...new Set(runtimeErrors)]
  if (errs.length) {
    log(`Runtime errors (${errs.length}):`)
    for (const e of errs) log(`  ${e}`)
  } else {
    log('No console errors, page errors, failed requests or HTTP errors.')
  }
  const ok = failed.length === 0 && errs.length === 0
  log(ok ? 'RESULT: PASS' : 'RESULT: FAIL')
  process.exitCode = ok ? 0 : 1
}

main().catch((err) => {
  console.error('E2E crashed:', err)
  process.exitCode = 1
})
