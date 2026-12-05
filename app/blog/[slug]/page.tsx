import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/safety'
import { POSTS } from '@/lib/blog'
import { SITE_NAME, SITE_URL } from '@/lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = POSTS.find((x) => x.slug === slug)
  if (!p) return {}
  return {
    title: `${p.title} | ${SITE_NAME}`,
    description: p.description,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: 'article', url: `/blog/${p.slug}`, siteName: SITE_NAME, title: p.title, description: p.description, publishedTime: p.date },
  }
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const p = POSTS.find((x) => x.slug === slug)
  if (!p) notFound()
  const url = `${SITE_URL}/blog/${p.slug}`
  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: p.title,
      description: p.description,
      inLanguage: 'en',
      datePublished: p.date,
      dateModified: p.date,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: p.title, item: url },
      ],
    },
    ...(p.faq?.length
      ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }]
      : []),
  ]
  const more = POSTS.filter((x) => x.slug !== p.slug).slice(0, 3)
  return (
    <>
      <SiteHeader />
      <main className="relative z-10 mx-auto w-full max-w-2xl px-4 py-8">
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
          <Link prefetch={false} href="/" className="hover:underline">Home</Link> / <Link prefetch={false} href="/blog" className="hover:underline">Blog</Link>
        </nav>
        <article className="mt-3 rounded-3xl border bg-card/95 p-6 sm:p-8">
          <h1 className="text-balance text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{p.title}</h1>
          <p className="mt-2 text-xs text-muted-foreground">By Omechat team · {p.date} · {p.readMin} min read</p>

          <div className="mt-5 rounded-2xl border border-primary/30 bg-primary/10 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">In short</p>
            <p className="mt-1 leading-relaxed text-foreground">{p.short}</p>
          </div>

          <nav aria-label="Contents" className="mt-5 text-sm">
            <p className="font-semibold">In this article</p>
            <ol className="mt-1 list-decimal pl-5 text-muted-foreground">
              {p.sections.map((s) => (
                <li key={s.h}><a href={`#${slugify(s.h)}`} className="hover:underline">{s.h}</a></li>
              ))}
              {p.faq?.length ? <li><a href="#faq" className="hover:underline">FAQ</a></li> : null}
            </ol>
          </nav>

          <div className="mt-6 flex flex-col gap-4 leading-relaxed text-muted-foreground [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground">
            {p.sections.map((s) => (
              <section key={s.h} id={slugify(s.h)} className="flex scroll-mt-24 flex-col gap-3">
                <h2>{s.h}</h2>
                {s.p.map((t) => <p key={t}>{t}</p>)}
                {s.list && (
                  <ul className="list-disc pl-5">
                    {s.list.map((li) => <li key={li} className="mt-1">{li}</li>)}
                  </ul>
                )}
              </section>
            ))}
            {p.faq?.length ? (
              <section id="faq" className="flex scroll-mt-24 flex-col gap-3">
                <h2>FAQ</h2>
                {p.faq.map((f) => (
                  <div key={f.q}>
                    <h3 className="font-semibold text-foreground">{f.q}</h3>
                    <p>{f.a}</p>
                  </div>
                ))}
              </section>
            ) : null}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link prefetch={false} href="/chat?mode=text" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Start text chat</Link>
            <Link prefetch={false} href="/chat?mode=video" className="rounded-full border px-5 py-3 text-sm font-semibold">Start video chat</Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Omechat is an independent service and is not affiliated with or endorsed by Omegle.</p>
        </article>

        <section className="mt-6">
          <h2 className="text-lg font-semibold">More from the blog</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {more.map((m) => (
              <li key={m.slug}><Link prefetch={false} href={`/blog/${m.slug}`} className="text-primary underline-offset-2 hover:underline">{m.title}</Link></li>
            ))}
          </ul>
        </section>
        {graph.map((g, i) => <JsonLd key={i} data={g} />)}
      </main>
      <SiteFooter />
    </>
  )
}
