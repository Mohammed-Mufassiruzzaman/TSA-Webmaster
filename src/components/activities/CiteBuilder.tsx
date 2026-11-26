import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import ActivityPanel from '@/components/ui/ActivityPanel'
import Button from '@/components/ui/Button'

// Ported from cite.js in the first, hand-coded version of this site and its citation form.
// Formats follow the MLA Style Center (2023) and APA Style (2023) guidance.
// Nothing typed here leaves the browser.

const MLA_MONTHS = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.']
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const cleanUrl = (url: string) => url.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')
const endDot = (s: string) => (/[.?!]$/.test(s) ? s : `${s}.`)

const todayIso = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

interface Values {
  tool: string
  company: string
  version: string
  date: string
  prompt: string
  url: string
}

const START: Values = {
  tool: 'ChatGPT',
  company: 'OpenAI',
  version: '',
  date: todayIso(),
  prompt: 'Explain the causes of the Dust Bowl in simple terms',
  url: 'https://chatgpt.com',
}

// One output row. The copy button reads the row's own text, so what is copied
// is exactly what is shown.
function OutputRow({ title, children }: { title: string; children: ReactNode }) {
  const bodyRef = useRef<HTMLParagraphElement>(null)
  const [label, setLabel] = useState('Copy')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const flash = (text: string) => {
    setLabel(text)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLabel('Copy'), 1600)
  }

  const copy = async () => {
    const body = bodyRef.current
    if (!body) return
    try {
      await navigator.clipboard.writeText(body.textContent ?? '')
      flash('Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(body)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
      flash('Selected')
    }
  }

  return (
    <div className="rounded-[12px] border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-fg">{title}</h3>
        <Button variant="ghost" size="sm" onClick={copy} className="relative min-w-[6.5rem] after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']">
          {label}
        </Button>
      </div>
      <p ref={bodyRef} className="mt-3 text-[16px] leading-relaxed break-words text-fg-2">
        {children}
      </p>
    </div>
  )
}

const fieldClass =
  'mt-2 h-11 w-full rounded-[12px] border border-line-2 bg-surface-2 px-3.5 text-[16px] text-fg placeholder:text-fg-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export function CiteBuilder() {
  const [v, setV] = useState<Values>(START)
  const set = (key: keyof Values) => (e: ChangeEvent<HTMLInputElement>) =>
    setV((prev) => ({ ...prev, [key]: e.target.value }))

  const tool = v.tool.trim() || 'Tool name'
  const company = v.company.trim() || 'Company'
  const version = v.version.trim()
  const prompt = v.prompt.trim() || 'Describe what you asked'
  const url = v.url.trim()
  const [y, m, d] = (v.date || '').split('-').map(Number)
  const hasDate = Boolean(y && m && d)
  const mlaDate = hasDate ? `${d} ${MLA_MONTHS[m - 1]} ${y}` : 'Day Mon. Year'
  const longDate = hasDate ? `${FULL_MONTHS[m - 1]} ${d}, ${y}` : 'the date'
  const year: string | number = hasDate ? y : 'Year'

  return (
    <ActivityPanel
      id="activity-cite-builder"
      title="AI citation builder"
      hint="Fill in what you used and the builder writes the citation in MLA and APA style, plus a plain sentence you can add to any assignment. Nothing you type here leaves your browser."
      data-activity="cite"
    >
      <form className="grid gap-5 md:grid-cols-2" onSubmit={(e) => e.preventDefault()} autoComplete="off">
        <div>
          <label htmlFor="cite-tool" className="text-[14px] font-medium text-fg">
            Tool name
          </label>
          <input id="cite-tool" name="tool" type="text" value={v.tool} onChange={set('tool')} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="cite-company" className="text-[14px] font-medium text-fg">
            Company that makes it
          </label>
          <input
            id="cite-company"
            name="company"
            type="text"
            value={v.company}
            onChange={set('company')}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="cite-version" className="text-[14px] font-medium text-fg">
            Version or model
          </label>
          <input
            id="cite-version"
            name="version"
            type="text"
            value={v.version}
            onChange={set('version')}
            aria-describedby="cite-version-help"
            className={fieldClass}
          />
          <small id="cite-version-help" className="mt-1.5 block text-[14px] text-fg-3">
            Optional. Shown in the tool’s settings or model menu.
          </small>
        </div>
        <div>
          <label htmlFor="cite-date" className="text-[14px] font-medium text-fg">
            Date you used it
          </label>
          <input id="cite-date" name="date" type="date" value={v.date} onChange={set('date')} className={fieldClass} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="cite-prompt" className="text-[14px] font-medium text-fg">
            What you asked, in a few words
          </label>
          <input
            id="cite-prompt"
            name="prompt"
            type="text"
            value={v.prompt}
            onChange={set('prompt')}
            className={fieldClass}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="cite-url" className="text-[14px] font-medium text-fg">
            Web address of the tool
          </label>
          <input id="cite-url" name="url" type="url" value={v.url} onChange={set('url')} className={fieldClass} />
        </div>
      </form>

      <div data-cite-out aria-live="polite" className="mt-7 grid gap-4">
        <OutputRow title="MLA 9">
          {`“${prompt.replace(/[.]$/, '')}” prompt. `}
          <i>{tool}</i>
          {`, ${version ? `${version} version, ` : ''}${company}, ${mlaDate}${url ? `, ${endDot(cleanUrl(url))}` : '.'}`}
        </OutputRow>
        <OutputRow title="APA 7">
          {`${endDot(company)} (${year}). `}
          <i>{tool}</i>
          {` ${version ? `(${version}) ` : ''}[Large language model].${url ? ` ${url}` : ''}`}
        </OutputRow>
        <OutputRow title="Plain disclosure">
          {`I used ${tool}${version ? ` (${version})` : ''} by ${company} on ${longDate}. I asked it to ${prompt
            .charAt(0)
            .toLowerCase()}${prompt.slice(1).replace(/[.]$/, '')}. I checked what it told me against other sources, and the final work is my own.`}
        </OutputRow>
      </div>
    </ActivityPanel>
  )
}
