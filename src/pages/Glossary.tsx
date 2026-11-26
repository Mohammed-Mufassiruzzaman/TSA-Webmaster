import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import { GLOSSARY } from '@/content/glossary'
import { noteGlossary } from '@/lib/store'
import Section from '@/components/ui/Section'
import PageHeader from '@/components/pages/PageHeader'
import GlossarySearch from '@/components/pages/GlossarySearch'
import GlossaryItem from '@/components/pages/GlossaryItem'
import { useDocumentTitle } from '@/components/pages/useDocumentTitle'

const KNOWN = new Set(GLOSSARY.map((t) => t.id))

// The term named in the URL hash, if it is a real term.
const hashTerm = (hash: string): string | null => {
  let id = hash.slice(1)
  try { id = decodeURIComponent(id) } catch { /* malformed escape: keep the raw text */ }
  return KNOWN.has(id) ? id : null
}

export default function Glossary() {
  useDocumentTitle('Glossary · Unboxed')
  const { hash } = useLocation()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Set<string>>(() => new Set(hashTerm(hash) ? [hashTerm(hash) as string] : []))

  // /glossary#token opens that term. Opening any term counts toward the Word Nerd pin.
  useEffect(() => {
    const id = hashTerm(hash)
    if (!id) return
    noteGlossary(id)
    setOpen((prev) => (prev.has(id) ? prev : new Set(prev).add(id)))
  }, [hash])

  const q = query.trim().toLowerCase()
  const matches = useMemo(
    () =>
      q
        ? GLOSSARY.filter((t) => `${t.term} ${t.definition} ${t.example}`.toLowerCase().includes(q))
        : GLOSSARY,
    [q],
  )

  const toggle = (id: string) => {
    if (!open.has(id)) noteGlossary(id)
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="Reference"
        title="Glossary"
        lede={`${GLOSSARY.length} terms from the course, each in one or two plain sentences with an example and a link to the lesson that explains it. Open ten to earn the Word Nerd pin.`}
      />
      <Section className="pt-12 md:pt-16">
        <GlossarySearch value={query} onChange={setQuery} />
        <p role="status" className="mt-3 font-mono text-[13px] text-fg-2 tabular-nums">
          {q ? `${matches.length} of ${GLOSSARY.length} terms match` : `All ${GLOSSARY.length} terms`}
        </p>

        {matches.length ? (
          <ul className="mt-8 border-t border-line">
            {matches.map((term) => (
              <GlossaryItem key={term.id} term={term} open={open.has(term.id)} onToggle={() => toggle(term.id)} />
            ))}
          </ul>
        ) : (
          <p className="mt-10 rounded-[16px] border border-line bg-surface/80 p-8 text-[17px] text-fg-2">
            No term matches that search. Try a shorter word.
          </p>
        )}
      </Section>
    </>
  )
}
