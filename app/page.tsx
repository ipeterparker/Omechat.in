import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { About } from '@/components/about'
import { HomeBannerSmall, HomeBannerWide, HomeNativeAd, HomeSocialBar } from '@/components/ads'
import { Features } from '@/components/features'
import { Safety, SiteFooter } from '@/components/safety'
import { SeoSection } from '@/components/seo-section'
import { OmegleAlternative } from '@/components/omegle-alternative'
import { RealOnline } from '@/components/real-online'
import { JsonLd } from '@/components/json-ld'
import { HOME_DESCRIPTION, HOME_TITLE, KEYWORDS, SITE_NAME, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  keywords: KEYWORDS,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: SITE_NAME, title: HOME_TITLE, description: HOME_DESCRIPTION, locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: HOME_TITLE, description: HOME_DESCRIPTION },
  robots: { index: true, follow: true },
}

const HOME_LD = [
  { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL, inLanguage: 'en' },
  { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon-512.png`, email: 'support@omechat.in' },
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: SITE_URL,
    applicationCategory: 'SocialNetworkingApplication',
    operatingSystem: 'Any (web browser)',
    description: HOME_DESCRIPTION,
    inLanguage: 'en',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  },
]

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="mx-auto w-full lg:grid lg:max-w-7xl lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-14 lg:px-8 lg:pt-8 2xl:max-w-[88rem]">
          <div>
            <Hero />
            <HomeBannerSmall />
            <About />
          </div>
        </div>
        <HomeBannerWide />
        <HomeNativeAd />
        <Features />
        <Safety />
        <SeoSection />
        <OmegleAlternative />
        <RealOnline />
      </main>
      <SiteFooter />
      <HomeSocialBar />
      <JsonLd data={HOME_LD} />
    </>
  )
}
