import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/safety'

export const metadata: Metadata = {
  title: 'Page not found | Omechat',
  robots: { index: false, follow: true },
}

const LINKS: [string, string][] = [
  ['Omegle alternative', '/omegle-alternative'],
  ['Random video chat', '/random-video-chat'],
  ['Random text chat', '/random-text-chat'],
  ['Blog', '/blog'],
  ['Safety tips', '/safety'],
  ['FAQ', '/faq'],
]

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center px-4 py-14 text-center">
        <p aria-hidden="true" className="text-7xl leading-none">{'\u{1F43B}'}</p>
        <p className="mt-4 text-6xl font-extrabold tracking-tight text-primary">404</p>
        <h1 className="mt-3 text-balance text-2xl font-bold tracking-tight">This page wandered off</h1>
        <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
          The link may be old or mistyped. The good news is that someone new is waiting to talk to you, so you can jump straight into a chat.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link prefetch={false} href="/chat?mode=text" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Start text chat</Link>
          <Link prefetch={false} href="/chat?mode=video" className="rounded-full border px-6 py-3 font-semibold">Start video chat</Link>
        </div>
        <Link prefetch={false} href="/" className="mt-4 text-sm font-semibold text-primary underline-offset-2 hover:underline">Back to the home page</Link>
        <div className="mt-10 w-full rounded-3xl border bg-card/95 p-5 text-left">
          <p className="text-sm font-semibold">Popular pages</p>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {LINKS.map(([l, h]) => (
              <li key={h}><Link prefetch={false} href={h} className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">{l}</Link></li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
