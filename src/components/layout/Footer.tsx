import { Link } from 'react-router'

const COURSE = [
  { to: '/learn', label: 'All lessons' },
  { to: '/learn/foundations/what-is-ai', label: 'Start lesson one' },
  { to: '/progress', label: 'Your progress' },
  { to: '/certificate', label: 'Certificate' },
] as const

const SITE = [
  { to: '/', label: 'Home' },
  { to: '/glossary', label: 'Glossary' },
  { to: '/sources', label: 'Sources and copyright' },
] as const

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-[max(16px,4vw)] py-14 md:grid-cols-3">
        <div>
          <p className="text-[17px] font-semibold tracking-[-0.03em] text-fg">Unboxed</p>
          <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-fg-2">
            A student-built AI course for grades 9 to 12, made for the 2026-27 TSA High School Webmaster event.
          </p>
        </div>
        <nav aria-labelledby="footer-course">
          <p id="footer-course" className="font-mono text-[12px] tracking-[0.06em] text-fg-3 uppercase">
            Course
          </p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {COURSE.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-[15px] text-fg-2 transition-colors duration-200 hover-fine:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-site">
          <p id="footer-site" className="font-mono text-[12px] tracking-[0.06em] text-fg-3 uppercase">
            Site
          </p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {SITE.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-[15px] text-fg-2 transition-colors duration-200 hover-fine:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
