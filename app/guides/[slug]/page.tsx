import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { LegalPage } from '@/components/legal-page'
import { GUIDES } from '@/lib/guides'
import { SITE_NAME, SITE_URL } from '@/lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const g = GUIDES.find((x) => x.slug === slug)
  if (!g) return {}
  return {
    title: `${g.title} — ${SITE_NAME}`,
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
  }
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params
  const g = GUIDES.find((x) => x.slug === slug)
  if (!g) notFound()
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.description,
    inLanguage: 'en',
    dateModified: '2026-11-29',
    mainEntityOfPage: `${SITE_URL}/guides/${g.slug}`,
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  }
  return (
    <LegalPage title={g.title} updated="November 2026" plain>
      <p>{g.intro}</p>
      {g.sections.map((s) => (
        <section key={s.h} className="flex flex-col gap-2">
          <h2>{s.h}</h2>
          {s.p.map((t) => <p key={t}>{t}</p>)}
        </section>
      ))}
      <p>
        More: <Link prefetch={false} href="/guides" className="underline">all guides</Link>,{' '}
        <Link prefetch={false} href="/safety" className="underline">safety</Link> and{' '}
        <Link prefetch={false} href="/guidelines" className="underline">guidelines</Link>.
      </p>
      <JsonLd data={ld} />
    </LegalPage>
  )
}
