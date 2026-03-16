/**
 * SEO Utilities
 * 
 * Helper functions to manage page titles, meta descriptions, and structured data
 */

interface SEOConfig {
  title: string
  description: string
  keywords?: string
  canonical?: string
  ogImage?: string
}

// Page-specific SEO configurations
export const seoConfig: Record<string, SEOConfig> = {
  landing: {
    title: 'Aegis Legal - Multi-Agent Legal Reasoning Swarm | UK GDPR Compliance',
    description: 'Bletchley-standard AI intelligence with Inference-Time Scaling and Constitutional AI. The UK\'s first multi-agent swarm providing immutable statutory citations and self-correcting legal audits.',
    keywords: 'legal AI, GDPR compliance, UK data protection, DPA 2018, legal reasoning, compliance automation',
    canonical: 'https://aegislegal.ai/'
  },
  login: {
    title: 'Sign In - Aegis Legal',
    description: 'Sign in to your Aegis Legal account to access AI-powered legal compliance tools.',
    canonical: 'https://aegislegal.ai/login'
  },
  signup: {
    title: 'Create Account - Aegis Legal',
    description: 'Start your free trial of Aegis Legal. No credit card required. Get instant access to UK GDPR compliance tools.',
    canonical: 'https://aegislegal.ai/signup'
  },
  dashboard: {
    title: 'Dashboard - Aegis Legal',
    description: 'Your Aegis Legal dashboard. Monitor compliance, analyze policies, and manage your legal AI tools.',
    canonical: 'https://aegislegal.ai/dashboard'
  },
  about: {
    title: 'About Us - Aegis Legal',
    description: 'Learn about Aegis Legal\'s mission to revolutionize legal compliance with AI-powered multi-agent reasoning systems.',
    canonical: 'https://aegislegal.ai/about'
  },
  contact: {
    title: 'Contact Us - Aegis Legal',
    description: 'Get in touch with the Aegis Legal team. We\'re here to help with your legal compliance needs.',
    canonical: 'https://aegislegal.ai/contact'
  },
  privacy: {
    title: 'Privacy Policy - Aegis Legal',
    description: 'Read our comprehensive privacy policy. Learn how Aegis Legal protects your data and complies with UK GDPR.',
    canonical: 'https://aegislegal.ai/privacy'
  },
  terms: {
    title: 'Terms of Service - Aegis Legal',
    description: 'Review our terms of service. Understand your rights and responsibilities when using Aegis Legal.',
    canonical: 'https://aegislegal.ai/terms'
  }
}

/**
 * Update page title
 */
export function updatePageTitle(view: string): void {
  const config = seoConfig[view] || seoConfig.landing
  document.title = config.title
}

/**
 * Update meta description
 */
export function updateMetaDescription(view: string): void {
  const config = seoConfig[view] || seoConfig.landing
  
  let metaDescription = document.querySelector('meta[name="description"]')
  if (!metaDescription) {
    metaDescription = document.createElement('meta')
    metaDescription.setAttribute('name', 'description')
    document.head.appendChild(metaDescription)
  }
  metaDescription.setAttribute('content', config.description)
}

/**
 * Update canonical URL
 */
export function updateCanonicalUrl(view: string): void {
  const config = seoConfig[view] || seoConfig.landing
  
  let canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', config.canonical || 'https://aegislegal.ai/')
}

/**
 * Update Open Graph meta tags
 */
export function updateOpenGraphTags(view: string): void {
  const config = seoConfig[view] || seoConfig.landing
  
  // OG Title
  let ogTitle = document.querySelector('meta[property="og:title"]')
  if (!ogTitle) {
    ogTitle = document.createElement('meta')
    ogTitle.setAttribute('property', 'og:title')
    document.head.appendChild(ogTitle)
  }
  ogTitle.setAttribute('content', config.title)
  
  // OG Description
  let ogDescription = document.querySelector('meta[property="og:description"]')
  if (!ogDescription) {
    ogDescription = document.createElement('meta')
    ogDescription.setAttribute('property', 'og:description')
    document.head.appendChild(ogDescription)
  }
  ogDescription.setAttribute('content', config.description)
  
  // OG URL
  let ogUrl = document.querySelector('meta[property="og:url"]')
  if (!ogUrl) {
    ogUrl = document.createElement('meta')
    ogUrl.setAttribute('property', 'og:url')
    document.head.appendChild(ogUrl)
  }
  ogUrl.setAttribute('content', config.canonical || 'https://aegislegal.ai/')
}

/**
 * Update all SEO tags for a page
 */
export function updateSEO(view: string): void {
  updatePageTitle(view)
  updateMetaDescription(view)
  updateCanonicalUrl(view)
  updateOpenGraphTags(view)
}

/**
 * Generate structured data (JSON-LD) for organization
 */
export function generateOrganizationSchema(): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Aegis Legal',
    url: 'https://aegislegal.ai',
    logo: 'https://aegislegal.ai/logo.png',
    description: 'AI-powered legal compliance and reasoning platform for UK GDPR and DPA 2018',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'GB'
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      email: 'hello@aegislegal.ai'
    },
    sameAs: [
      'https://twitter.com/aegislegal',
      'https://linkedin.com/company/aegislegal',
      'https://github.com/aegislegal'
    ]
  })
}

/**
 * Generate structured data (JSON-LD) for software application
 */
export function generateSoftwareSchema(): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Aegis Legal',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'GBP',
      description: 'Free trial available'
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '127'
    },
    description: 'Multi-agent legal reasoning swarm for UK GDPR compliance and DPA 2018 statutory analysis'
  })
}

/**
 * Inject structured data into page
 */
export function injectStructuredData(): void {
  // Remove existing structured data
  const existingScripts = document.querySelectorAll('script[type="application/ld+json"]')
  existingScripts.forEach(script => script.remove())
  
  // Add organization schema
  const orgScript = document.createElement('script')
  orgScript.type = 'application/ld+json'
  orgScript.textContent = generateOrganizationSchema()
  document.head.appendChild(orgScript)
  
  // Add software schema
  const softwareScript = document.createElement('script')
  softwareScript.type = 'application/ld+json'
  softwareScript.textContent = generateSoftwareSchema()
  document.head.appendChild(softwareScript)
}
