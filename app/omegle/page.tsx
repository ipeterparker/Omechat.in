import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/safety'
import { SITE_NAME, SITE_URL } from '@/lib/seo'

const TITLE = 'Omegle and Omechat: What Omegle Was, Why It Closed and Where to Chat Now'
const DESC = 'Omegle closed in November 2023. Learn what it was, why it shut down, and how Omechat, an independent site with no connection to Omegle, offers free text and video chat with strangers.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: '/omegle' },
  openGraph: { type: 'article', url: '/omegle', siteName: SITE_NAME, title: TITLE, description: DESC },
}

const FAQ = [
  { q: 'Is Omechat Omegle?', a: 'No. Omechat has no connection with Omegle, its founder or its owners. It is an independent website with its own code, servers and rules.' },
  { q: 'Is Omegle still working?', a: 'No. Omegle closed permanently on 8 November 2023 after about fourteen years.' },
  { q: 'Why did Omegle shut down?', a: 'Its founder said that the cost and stress of dealing with misuse of the platform, including legal pressure, had become impossible to sustain.' },
  { q: 'Is there an Omegle video chat now?', a: 'The original is closed. Independent sites such as Omechat offer random video chat with strangers in the browser.' },
  { q: 'Is there an Omegle text chat without login?', a: 'Omechat text chat needs no login or sign-up. You accept the rules and press Start.' },
  { q: 'Is omegle.com the real Omegle?', a: 'Omegle is closed, so any site that claims to be the new or official Omegle is not affiliated with the original. Check who runs a site before using it.' },
  { q: 'Is Omechat free?', a: 'Yes. Text chat and video chat are free to use. You must be 18 or older.' },
  { q: 'Does Omechat work on phones in India?', a: 'Yes. It runs in any modern phone browser and is built to load on ordinary mobile data.' },
]

const STEPS = [
  ['Open Omechat', 'Go to omechat.in on your phone or computer. No app is needed.'],
  ['Pick text or video', 'Text chat needs no sign-up. For video, allow the camera and microphone when your browser asks.'],
  ['Accept the rules', 'Confirm that you are 18 or older and agree to the house rules.'],
  ['Press Start', 'You join the waiting line and are paired with the next person.'],
  ['Skip or report anytime', 'Not feeling the chat? Press Skip. Someone breaks the rules? Press Report.'],
]

export default function OmeglePage() {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: TITLE, description: DESC, url: `${SITE_URL}/omegle`, inLanguage: 'en', dateModified: '2026-12-05', isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL }, { '@type': 'ListItem', position: 2, name: 'Omegle', item: `${SITE_URL}/omegle` }] },
  ]
  return (
    <>
      <SiteHeader />
      <main className="relative z-10 mx-auto w-full max-w-2xl px-4 py-8">
        <article className="rounded-3xl border bg-card/95 p-6 sm:p-8">
          <h1 className="text-balance text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Omegle and Omechat: what happened, and where to chat now</h1>
          <p className="mt-2 text-xs text-muted-foreground">By Omechat team · Updated 5 December 2026</p>

          <div className="mt-5 rounded-2xl border border-primary/30 bg-primary/10 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">In short</p>
            <p className="mt-1 leading-relaxed text-foreground">Omegle, the random chat website, closed on 8 November 2023. Omechat is a different, independent website. It has no connection with Omegle, but it offers the same kind of free text chat and video chat with strangers, with spam control and a one-tap Skip and Report.</p>
          </div>

          <div className="mt-6 flex flex-col gap-4 leading-relaxed text-muted-foreground [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground">
            <h2>Not connected to Omegle</h2>
            <p>Let us say this first so there is no confusion. Omechat is not Omegle, is not owned by the people behind Omegle and is not endorsed by them. We use our own code and run our own servers. The name Omegle belongs to its owners, and we mention it here only because many people search for it when they are looking for a place to chat with strangers.</p>

            <h2>What Omegle was</h2>
            <p>Omegle launched in 2009 and became one of the most used places on the internet to talk to a random stranger. You opened the site, picked text or video and were matched with someone within seconds. There were no profiles and nothing was saved. When either person left, the conversation was gone. That simplicity is why millions of people used it, and why so many still look for something like it.</p>

            <h2>Why it closed</h2>
            <p>In its farewell message in November 2023, the founder said that operating the site had become unsustainable financially and mentally. He described the constant fight against misuse of an anonymous service and the cost of facing legal challenges. In short, matching strangers is easy, but keeping a site like that safe at scale is hard and expensive.</p>

            <h2>What changed for the next generation of sites</h2>
            <p>Any random chat site built after Omegle has to take safety seriously from day one. That means rules that are enforced, tools to report people, protection against spam and bots, a clear minimum age and a privacy page that says what is stored. Omechat is built around those ideas. Messages are not kept as a history you can browse, you can leave a chat with one tap, and people who send the same advertisement to many strangers are stopped.</p>

            <h2>How to start chatting on Omechat</h2>
            <ol className="flex flex-col gap-2">
              {STEPS.map(([h, t], i) => (
                <li key={h} className="flex gap-3"><span className="font-mono text-primary">{String(i + 1).padStart(2, '0')}</span><span><strong className="text-foreground">{h}.</strong> {t}</span></li>
              ))}
            </ol>

            <h2>Omegle text chat and Omegle video chat, the Omechat way</h2>
            <p>If you used to open Omegle for text, Omechat text chat works the same way: press Start and type. It needs no sign-up, loads quickly on mobile data and has a Skip button that is always on screen. If you preferred video, Omechat video chat runs in the browser, so there is nothing to install, and you can turn your camera off or leave at any moment. Both are free.</p>

            <h2>Using it safely</h2>
            <p>The same sensible rules apply as on any site where you meet strangers. Keep your phone number, address, school, workplace and payment details private, never send money, and do not click links people send you. A first message that is only a link or a social media handle is almost always an advertisement, so skip it. You must be 18 or older to use the site. Our <Link prefetch={false} href="/safety" className="underline">safety page</Link> and <Link prefetch={false} href="/guidelines" className="underline">guidelines</Link> explain the details.</p>

            <h2>Go deeper</h2>
            <ul className="list-disc pl-5">
              <li><Link prefetch={false} href="/blog/omegle-alternative-text-chat-video-chat-guide" className="underline">The complete guide to Omegle alternatives, text chat and video chat</Link></li>
              <li><Link prefetch={false} href="/blog/what-happened-to-omegle" className="underline">What happened to Omegle: the full story</Link></li>
              <li><Link prefetch={false} href="/omegle-alternative" className="underline">Omegle alternative: how Omechat compares</Link></li>
              <li><Link prefetch={false} href="/omegle-video-chat" className="underline">Omegle-style video chat</Link> and <Link prefetch={false} href="/omegle-text-chat" className="underline">text chat</Link></li>
            </ul>

            <h2>Frequently asked questions</h2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold text-foreground">{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link prefetch={false} href="/chat?mode=text" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Start text chat</Link>
            <Link prefetch={false} href="/chat?mode=video" className="rounded-full border px-5 py-3 text-sm font-semibold">Start video chat</Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Omechat is an independent service and is not affiliated with, endorsed by or connected to Omegle.</p>
        </article>
        {ld.map((d, i) => <JsonLd key={i} data={d} />)}
      </main>
      <SiteFooter />
    </>
  )
}
