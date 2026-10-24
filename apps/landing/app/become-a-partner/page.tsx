import type { Metadata } from 'next'
import BecomeAPartnerClient from './BecomeAPartnerClient'
import { faqs } from './faqs'

export const metadata: Metadata = {
  title: 'Registra tu negocio — enplan. para negocios',
  description:
    'Atrae clientes nuevos en Aguascalientes con enplan. Primer mes gratis, sin permanencia. Dashboard en tiempo real y promociones verificables.',
  alternates: {
    canonical: '/become-a-partner',
  },
  openGraph: {
    title: 'Registra tu negocio — enplan. para negocios',
    description: 'Atrae clientes nuevos en Aguascalientes. Primer mes gratis, sin permanencia.',
    type: 'website',
    url: '/become-a-partner',
  },
}

function FaqStructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export default function BecomeAPartnerPage() {
  return (
    <>
      <FaqStructuredData />
      <BecomeAPartnerClient />
    </>
  )
}
