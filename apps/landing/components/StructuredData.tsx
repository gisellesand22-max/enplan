const SITE_URL = 'https://enplan.app'

/**
 * Schema.org JSON-LD for the brand itself (not individual negocios — those
 * live behind app.enplan.app). Organization + WebSite so search engines and
 * AI answer engines have a clean, structured description of what enplan. is.
 */
export function StructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'enplan.',
        url: SITE_URL,
        logo: `${SITE_URL}/apple-icon.png`,
        description:
          'enplan. es una plataforma de beneficios y promociones exclusivas en negocios locales de Aguascalientes, México.',
        areaServed: {
          '@type': 'City',
          name: 'Aguascalientes',
        },
        sameAs: [
          'https://www.instagram.com/enplan.ags/',
          'https://www.tiktok.com/@enplan.app',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email: 'hola@enplan.app',
          telephone: '+52-442-128-1914',
          areaServed: 'MX',
          availableLanguage: ['Spanish'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'enplan.',
        description:
          'Descubre promociones exclusivas en restaurantes, cafés, gimnasios y más negocios locales de Aguascalientes.',
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'es-MX',
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}
