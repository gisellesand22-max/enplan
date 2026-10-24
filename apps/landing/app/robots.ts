import type { MetadataRoute } from 'next'

const SITE_URL = 'https://enplan.app'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
      // AI answer-engine crawlers — explicitly allowed so enplan. can be
      // cited/found in ChatGPT, Claude, Perplexity, etc. (AEO, not just SEO).
      { userAgent: 'OAI-SearchBot', allow: '/' }, // ChatGPT search
      { userAgent: 'ChatGPT-User', allow: '/' }, // ChatGPT browsing on a user's behalf
      { userAgent: 'GPTBot', allow: '/' }, // OpenAI training
      { userAgent: 'ClaudeBot', allow: '/' }, // Anthropic crawling
      { userAgent: 'anthropic-ai', allow: '/' },
      { userAgent: 'Claude-User', allow: '/' },
      { userAgent: 'Claude-SearchBot', allow: '/' },
      { userAgent: 'PerplexityBot', allow: '/' },
      { userAgent: 'Perplexity-User', allow: '/' },
      { userAgent: 'Google-Extended', allow: '/' }, // Gemini/Bard training & grounding
      { userAgent: 'Applebot-Extended', allow: '/' }, // Apple Intelligence
      { userAgent: 'Bingbot', allow: '/' },
      { userAgent: 'CCBot', allow: '/' }, // Common Crawl — feeds many models
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
