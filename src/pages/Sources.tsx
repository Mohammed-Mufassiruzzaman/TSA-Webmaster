import type { ReactNode } from 'react'
import { Code2, EyeOff, FileText, HardDrive, Layers, Lock, Package, ScanSearch, ShieldCheck } from 'lucide-react'
import { DESIGN_REFERENCES, REFERENCES, TECH_ROWS } from '@/content/references'
import Section from '@/components/ui/Section'
import PageHeader from '@/components/pages/PageHeader'
import ReferenceList from '@/components/pages/ReferenceList'
import { useDocumentTitle } from '@/components/pages/useDocumentTitle'

const SECTIONS = [
  { id: 'forms', label: 'TSA forms' },
  { id: 'references', label: 'References' },
  { id: 'technology', label: 'Technology' },
  { id: 'security', label: 'Security' },
  { id: 'copyright', label: 'Copyright and permissions' },
  { id: 'ai-disclosure', label: 'AI disclosure' },
] as const

const SECURITY: { icon: typeof ShieldCheck; title: string; text: string }[] = [
  { icon: ShieldCheck, title: 'Strict Content Security Policy', text: 'Only our own scripts, styles, fonts and images can load.' },
  { icon: Code2, title: 'Trusted Types', text: 'The browser refuses to turn plain text into code, so injected scripts cannot run.' },
  { icon: Lock, title: 'HTTPS only, with HSTS', text: 'Every visit is encrypted, and browsers are told to refuse plain HTTP.' },
  { icon: Layers, title: 'Cannot be framed', text: 'No other site can place Unboxed inside its own page.' },
  { icon: EyeOff, title: 'No cookies, accounts or trackers', text: 'No sign-in, no analytics, no ads and no third-party requests.' },
  { icon: HardDrive, title: 'Nothing you type leaves', text: 'Progress and your name stay in this browser. Nothing is sent to a server.' },
  { icon: Package, title: 'Pinned dependencies', text: 'Every package is pinned to an exact version and recorded in a lockfile.' },
  { icon: ScanSearch, title: 'Scanned and reviewed', text: 'An automated scan blocks unsafe code patterns, and a review used Cloudflare’s security-audit skill.' },
]

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-line py-14 md:py-20">
      <h2 id={`${id}-title`} className="text-[clamp(2rem,3.6vw,3rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-fg">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  )
}

const H3 = ({ children }: { children: ReactNode }) => (
  <h3 className="mt-12 mb-4 text-[20px] font-semibold tracking-[-0.02em] text-fg first:mt-0">{children}</h3>
)

const P = ({ children }: { children: ReactNode }) => (
  <p className="mt-4 max-w-[68ch] text-[17px] leading-[1.65] text-fg-2">{children}</p>
)

const TableWrap = ({ children, label }: { children: ReactNode; label: string }) => (
  <div className="mt-6 overflow-x-auto rounded-[16px] border border-line" tabIndex={0} role="region" aria-label={label}>
    {children}
  </div>
)

const th = 'border-b border-line bg-surface px-4 py-3 text-left font-mono text-[12px] tracking-[0.06em] text-fg-3 uppercase'
const td = 'border-b border-line px-4 py-4 align-top text-[16px] leading-[1.6] text-fg-2 last:border-b-0'

export default function Sources() {
  useDocumentTitle('Sources and AI disclosure · Unboxed')

  return (
    <>
      <PageHeader
        eyebrow="Reference"
        title="Sources"
        lede="Where every fact on this site comes from, what the site is built with, who owns what, and how AI was used to make it."
      />
      <Section className="pt-10 md:pt-12">
        <nav aria-label="On this page">
          <ul className="flex flex-wrap gap-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex h-9 items-center rounded-full border border-line-2 px-4 text-[14px] text-fg-2 transition-[transform,color,border-color] duration-150 ease-out hover-fine:border-fg-3 hover-fine:text-fg active:scale-[0.97]"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Block id="forms" title="TSA forms">
          <ul className="grid gap-4 md:grid-cols-2">
            <li>
              <a
                href="/docs/student-copyright-checklist.pdf"
                className="group flex h-full items-start gap-4 rounded-[16px] border border-line bg-surface/80 p-6 transition-[transform,border-color] duration-200 ease-out hover-fine:-translate-y-0.5 hover-fine:border-line-2 active:scale-[0.99]"
              >
                <FileText aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-6 shrink-0 text-accent-2" />
                <span>
                  <span className="block text-[18px] font-medium text-fg">Student Copyright Checklist</span>
                  <span className="mt-2 block text-[15px] text-fg-2">One page. What this site uses and who owns it. PDF</span>
                </span>
              </a>
            </li>
            <li>
              <a
                href="/docs/resources-and-ai-reflection.pdf"
                className="group flex h-full items-start gap-4 rounded-[16px] border border-line bg-surface/80 p-6 transition-[transform,border-color] duration-200 ease-out hover-fine:-translate-y-0.5 hover-fine:border-line-2 active:scale-[0.99]"
              >
                <FileText aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-6 shrink-0 text-accent-2" />
                <span>
                  <span className="block text-[18px] font-medium text-fg">Resources and AI Reflection</span>
                  <span className="mt-2 block text-[15px] text-fg-2">How AI and other tools shaped the site. PDF</span>
                </span>
              </a>
            </li>
          </ul>
        </Block>

        <Block id="references" title="References">
          <P>
            {REFERENCES.length} sources for the lesson content, in alphabetical order. Each entry lists the lessons that rely
            on it.
          </P>
          <ReferenceList items={REFERENCES} />

          <H3>Design and development references</H3>
          <P>Each one names what it supports on this site. Links open in a new tab.</P>
          <ReferenceList items={DESIGN_REFERENCES} />
        </Block>

        <Block id="technology" title="Technology">
          <P>
            Unboxed is a React application, built with Vite and TypeScript and styled with Tailwind CSS.
          </P>
          <TableWrap label="Technology table">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  <th scope="col" className={th}>
                    Part
                  </th>
                  <th scope="col" className={th}>
                    What is used
                  </th>
                </tr>
              </thead>
              <tbody>
                {TECH_ROWS.map((row) => (
                  <tr key={row.part}>
                    <th scope="row" className={`${td} w-[30%] font-medium text-fg`}>
                      {row.part}
                    </th>
                    <td className={td}>{row.uses}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
          <P>
            <strong className="font-medium text-fg">No website builder or content management system was used.</strong> Every
            page is code in our repository.
          </P>
        </Block>

        <Block id="security" title="How this site protects visitors">
          <P>
            These are the protections built into the site, in plain words.
          </P>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SECURITY.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-[16px] border border-line bg-surface/80 p-5">
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-5 text-accent-2" />
                <p className="mt-4 text-[16px] font-medium text-fg">{title}</p>
                <p className="mt-2 text-[15px] leading-[1.55] text-fg-2">{text}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="copyright" title="Copyright and permissions">
          <P>
            No copyrighted material from other sources is reproduced on this site. Here is what the site contains and who
            owns it.
          </P>
          <ul className="mt-6 grid max-w-[68ch] gap-4 text-[17px] leading-[1.65] text-fg-2">
            <li>
              <strong className="font-medium text-fg">Text.</strong> Written for this site. Facts, figures and study results
              are stated in our own words and credited in the reference list.
            </li>
            <li>
              <strong className="font-medium text-fg">Graphics.</strong> No photographs and no AI-generated images. The
              backgrounds, charts, pins and module drawings are all drawn in code for this site.
            </li>
            <li>
              <strong className="font-medium text-fg">Fonts.</strong> Geist and Geist Mono are licensed under the SIL Open
              Font License 1.1, which allows free use and self-hosting. They are bundled with the site.
            </li>
            <li>
              <strong className="font-medium text-fg">Components.</strong> Code from Kokonut UI and Watermelon UI is used
              under the MIT License. React Bits is used under its MIT license with the Commons Clause, which allows use as
              part of a website. Each adapted file says where it came from.
            </li>
            <li>
              <strong className="font-medium text-fg">Product names.</strong> ChatGPT, Claude, Gemini, Copilot and the other
              tools named in the lessons are trademarks of their owners. They are named only to identify them. No logos are
              shown, and no company sponsors or endorses this site.
            </li>
            <li>
              <strong className="font-medium text-fg">Code.</strong> Original to this project, except the component code
              listed above.
            </li>
          </ul>
        </Block>

        <Block id="ai-disclosure" title="AI disclosure">
          <P>A site that teaches students to disclose AI use should do it first. TSA permits generative AI in this event. This is the full record.</P>
          <TableWrap label="AI disclosure table">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  <th scope="col" className={th}>
                    Tool
                  </th>
                  <th scope="col" className={th}>
                    What it did
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className={`${td} w-[34%] font-medium text-fg`}>
                    Claude by Anthropic
                  </th>
                  <td className={td}>
                    Earlier versions were written with Claude Fable 5.2. This version was directed by Claude Opus 5.5, with
                    Claude Haiku 5.5 agents writing most of the code, all reviewed by the team.
                  </td>
                </tr>
                <tr>
                  <th scope="row" className={`${td} font-medium text-fg`}>
                    Higgsfield with GPT Image 2.6
                  </th>
                  <td className={td}>Images for earlier versions. All of them were removed. No AI-generated image appears on the site now.</td>
                </tr>
                <tr>
                  <th scope="row" className={`${td} font-medium text-fg`}>
                    Design guidance
                  </th>
                  <td className={td}>Emil Kowalski’s design-engineering skills, which shaped motion, timing and interaction.</td>
                </tr>
                <tr>
                  <th scope="row" className={`${td} font-medium text-fg`}>
                    Security guidance
                  </th>
                  <td className={td}>Cloudflare’s security-audit skill, used to review the code and the headers.</td>
                </tr>
              </tbody>
            </table>
          </TableWrap>

          <H3>What AI does not do here</H3>
          <P>
            No AI model runs on this website. The next-word predictor is a small word-pair counter in your browser. Sample
            replies in the prompt lab and the claim check were written in advance. Nothing you type is sent anywhere.
          </P>

          <H3>How the work was checked</H3>
          <ul className="mt-4 grid max-w-[68ch] gap-3 text-[17px] leading-[1.65] text-fg-2">
            <li>Every statistic, date and quotation in the lessons was compared with the source in the reference list.</li>
            <li>Every page and activity was tested in a browser at desktop and phone widths.</li>
            <li>The code was scanned for unsafe patterns, and the security headers were checked before release.</li>
          </ul>
          <P>The team is responsible for everything published here, including the parts that AI drafted.</P>
        </Block>
      </Section>
    </>
  )
}
