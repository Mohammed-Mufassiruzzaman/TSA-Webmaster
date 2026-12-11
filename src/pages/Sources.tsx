import type { ReactNode } from 'react'
import { Code2, EyeOff, FileText, HardDrive, Layers, Lock, Package, ScanFace, ScanSearch, ShieldCheck } from 'lucide-react'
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
  { id: 'ai-disclosure', label: 'AI use' },
] as const

const SECURITY: { icon: typeof ShieldCheck; title: string; text: string }[] = [
  {
    icon: ShieldCheck,
    title: 'Strict Content Security Policy',
    text: 'Scripts, styles, fonts and images load only from this site. The one exception is the human check page, which loads Cloudflare Turnstile.',
  },
  { icon: Code2, title: 'Trusted Types', text: 'The browser refuses to turn plain text into code, so injected scripts cannot run.' },
  { icon: Lock, title: 'HTTPS only, with HSTS', text: 'Every visit is encrypted, and browsers are told to refuse plain HTTP.' },
  { icon: Layers, title: 'Cannot be framed', text: 'No other site can place Unboxed inside its own page.' },
  {
    icon: ScanFace,
    title: 'Human check before the course',
    text: "Cloudflare Turnstile keeps bots out before the course loads. To run the check, Turnstile receives the visitor's browser signals and IP address, and nothing else about the visitor is sent anywhere. The pass is one cookie, valid for 12 hours. It holds an expiry time and a signature and nothing about you.",
  },
  {
    icon: EyeOff,
    title: 'No accounts, trackers or ads',
    text: 'There is no sign-in and no analytics. After the check, the course loads nothing from other sites.',
  },
  {
    icon: HardDrive,
    title: 'Nothing you type leaves',
    text: 'Progress and your name stay in this browser (localStorage). Nothing you type is sent anywhere.',
  },
  { icon: Package, title: 'Pinned dependencies', text: 'Every package is pinned to an exact version and recorded in a lockfile.' },
  {
    icon: ScanSearch,
    title: 'Scanned and reviewed',
    text: "An automated scan blocks unsafe code patterns. The code was reviewed against Cloudflare's security-audit guide.",
  },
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
  <div className="mt-6 overflow-x-auto rounded-panel border border-line" tabIndex={0} role="region" aria-label={label}>
    {children}
  </div>
)

const th = 'border-b border-line bg-surface px-4 py-3 text-left font-mono text-[13px] text-fg-3'
const td = 'border-b border-line px-4 py-4 align-top text-[16px] leading-[1.6] text-fg-2 last:border-b-0'

export default function Sources() {
  useDocumentTitle('Sources and AI use · Unboxed')

  return (
    <>
      <PageHeader
        title="Sources"
        lede="Where every fact on this site comes from, what the site is built with, who owns what, and how the team handled AI."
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
          <ul className="border-t border-line">
            <li className="border-b border-line">
              <a
                href="/docs/student-copyright-checklist.pdf"
                className="group flex items-start gap-4 py-6 transition-[background-color] duration-200 ease-out hover-fine:bg-paper-2"
              >
                <FileText aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-6 shrink-0 text-accent-2" />
                <span>
                  <span className="block text-[18px] font-medium text-fg">Student Copyright Checklist</span>
                  <span className="mt-2 block text-[15px] text-fg-2">One page on what this site uses and who owns it. PDF</span>
                </span>
              </a>
            </li>
            <li className="border-b border-line">
              <a
                href="/docs/resources-and-ai-reflection.pdf"
                className="group flex items-start gap-4 py-6 transition-[background-color] duration-200 ease-out hover-fine:bg-paper-2"
              >
                <FileText aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-6 shrink-0 text-accent-2" />
                <span>
                  <span className="block text-[18px] font-medium text-fg">Resources and AI Reflection</span>
                  <span className="mt-2 block text-[15px] text-fg-2">How the team used AI and other tools, and what it checked. PDF</span>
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
          <P>Unboxed is a React application, built with Vite and TypeScript and styled with Tailwind CSS.</P>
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
            <strong className="font-medium text-fg">The site uses no website builder or content management system.</strong>{' '}
            Every page is code in our repository.
          </P>
        </Block>

        <Block id="security" title="How this site protects visitors">
          <P>The protections built into the site, in plain words.</P>
          <ul className="mt-8 grid border-t border-line sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {SECURITY.map(({ icon: Icon, title, text }) => (
              <li key={title} className="border-b border-line py-6">
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-5 text-accent-2" />
                <p className="mt-4 text-[16px] font-medium text-fg">{title}</p>
                <p className="mt-2 text-[15px] leading-[1.55] text-fg-2">{text}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="copyright" title="Copyright and permissions">
          <P>No copyrighted material from other sources is reproduced on this site. Here is what the site contains and who owns it.</P>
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
              <strong className="font-medium text-fg">Lesson videos.</strong> Each video is drawn from HTML with our own
              renderer and encoded with ffmpeg. The narration is an AI-generated voice, described under AI use. The videos
              contain no photographs or AI-generated images.
            </li>
            <li>
              <strong className="font-medium text-fg">Fonts.</strong> Inter Tight and Geist Mono are licensed under the SIL Open
              Font License 1.1, which allows free use and self-hosting. They are bundled with the site.
            </li>
            <li>
              <strong className="font-medium text-fg">Components.</strong> Code from Kokonut UI and Watermelon UI is used
              under the MIT License. React Bits is used under its MIT license with the Commons Clause, which allows use as
              part of a website. Each adapted file says where it came from.
            </li>
            <li>
              <strong className="font-medium text-fg">Animation.</strong> GSAP and @gsap/react are free to use, including in
              commercial work, under GSAP's Standard "No Charge" License from Webflow. The site uses GSAP for its scroll reveals.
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

        <Block id="ai-disclosure" title="AI use">
          <P>
            TSA allows generative AI in this event. How the team used it and checked the results is described in the{' '}
            <a
              href="/docs/resources-and-ai-reflection.pdf"
              className="text-fg underline decoration-line-2 underline-offset-4 hover-fine:text-accent-2"
            >
              Resources and AI Reflection
            </a>
            .
          </P>

          <H3>What AI does not do here</H3>
          <P>
            No AI model runs on this website. The next-word predictor is a small word-pair counter in your browser. Sample
            replies in the prompt lab and the claim check were written in advance. Nothing you type is sent anywhere.
          </P>

          <P>The team is responsible for everything published here.</P>

          <H3>AI voice in the lesson videos</H3>
          <P>
            Each lesson video is narrated by an AI voice. The voice is Kokoro-82M, a text-to-speech model by hexgrad,
            using the af_heart voice. It is released under the Apache License 2.0. The narration follows the lesson text.
            The team is responsible for it, as for everything else on this site. The videos are not AI-generated pictures:
            the frames are drawn in code.
          </P>

          <H3>How the content was checked</H3>
          <ul className="list-disc space-y-2 pl-5 text-fg-2">
            <li>Statistics and claims were compared with the sources cited on this page.</li>
            <li>
              Every page was tested in a browser at phone and desktop widths. An automated run also went through every
              lesson.
            </li>
            <li>An automated scan blocks unsafe code patterns.</li>
            <li>The security of the site was reviewed against Cloudflare's security audit guide.</li>
          </ul>
        </Block>
      </Section>
    </>
  )
}
