import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/safety'
import { POSTS } from '@/lib/blog'
import { PAGES, SITE_NAME, SITE_URL } from '@/lib/seo'

const TITLE = 'Omechat Blog: Random Chat Tips, Safety and Omegle Alternatives'
const DESC = 'Guides and answers about random video and text chat: what happened to Omegle, how matching works, conversation starters, safety and spam.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: '/blog' },
  openGraph: { type: 'website', url: '/blog', siteName: SITE_NAME, title: TITLE, description: DESC },
}

export default function BlogIndex() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Omechat Blog',
    url: `${SITE_URL}/blog`,
    inLanguage: 'en',
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    blogPost: POSTS.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, datePublished: p.date })),
  }
  return (
    <>
      <SiteHeader />
      <main className="relative z-10 mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="text-balance text-3xl font-bold tracking-tight">Omechat Blog</h1>
        <p className="mt-2 text-muted-foreground">Plain answers about random chat: safety, matching, conversation ideas and the story of Omegle.</p>
        <ul className="mt-6 flex flex-col gap-3">
          {POSTS.map((p) => (
            <li key={p.slug}>
              <Link prefetch={false} href={`/blog/${p.slug}`} className="block rounded-3xl border bg-card/95 p-5 transition-colors hover:border-primary/50">
                <h2 className="text-lg font-semibold leading-snug">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                <p className="mt-3 text-xs text-muted-foreground">{p.date} · {p.readMin} min read</p>
              </Link>
            </li>
          ))}
        </ul>
        <section className="mt-10">
          <h2 className="text-lg font-semibold">Browse by topic</h2>
          <p className="mt-1 text-sm text-muted-foreground">Quick pages for the things people look for most.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PAGES.map((p) => (
              <li key={p.slug}>
                <Link prefetch={false} href={`/${p.slug}`} className="inline-block rounded-full border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">{p.h1}</Link>
              </li>
            ))}
            <li><Link prefetch={false} href="/omegle" className="inline-block rounded-full border px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground">Omegle and Omechat</Link></li>
          </ul>
        </section>
        <JsonLd data={ld} />
      </main>
      <SiteFooter />
    </>
  )
}
