import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'Contact Us — Omechat',
  alternates: { canonical: '/contact' },
  description: 'Contact Omechat for questions, feedback, bug reports, safety concerns or to report a problem.',
}

export default function ContactPage() {
  return (
    <LegalPage title="Contact Omechat" updated="November 2026">
      <h2>Email</h2>
      <p>
        For questions, feedback, bug reports or safety concerns, write to{' '}
        <a href="mailto:support@omechat.in" className="underline">support@omechat.in</a>.
      </p>
      <h2>Reporting a user</h2>
      <p>
        If someone breaks the rules during a chat, use the Report option inside the chat. For serious problems such as
        threats or blackmail, also read our safety page and report it to your local police or your country's cybercrime reporting service (for example cybercrime.gov.in in India or ic3.gov in the USA).
      </p>
      <h2>What to include</h2>
      <p>
        Tell us what happened, which page or chat type you were using (text or video), and what device and browser you
        use. Please do not send passwords or private documents.
      </p>
    </LegalPage>
  )
}
