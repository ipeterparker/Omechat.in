import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal-page'
import { GUIDES } from '@/lib/guides'

export const metadata: Metadata = {
  title: 'Guides — Omechat',
  alternates: { canonical: '/guides' },
  description: 'Safety tips and chat guides from Omechat: how to stay safe on random chat sites, what to do about threats online, and how to start a good conversation.',
}

export default function GuidesPage() {
  return (
    <LegalPage title="Omechat guides" updated="November 2026" plain>
      <p>Short, practical guides for talking to strangers online.</p>
      {GUIDES.map((g) => (
        <div key={g.slug} className="flex flex-col gap-1">
          <h2>
            <Link prefetch={false} href={`/guides/${g.slug}`} className="underline underline-offset-2">{g.title}</Link>
          </h2>
          <p>{g.description}</p>
        </div>
      ))}
    </LegalPage>
  )
}
