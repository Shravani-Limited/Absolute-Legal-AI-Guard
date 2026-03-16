# SEO & Sitemap Quick Reference

## Quick Commands

```bash
# Generate sitemap manually
npm run generate-sitemap

# Build (auto-generates sitemap)
npm run build

# Development server
npm run dev
```

## File Locations

```
public/
├── sitemap.xml          # XML sitemap (auto-generated)
└── robots.txt           # Robots exclusion file

src/
└── utils/
    └── seo.ts           # SEO utility functions

scripts/
└── generate-sitemap.js  # Sitemap generator script

index.html               # Contains meta tags
```

## Sitemap URLs

| URL | Priority | Frequency |
|-----|----------|-----------|
| `/` | 1.0 | Weekly |
| `/login` | 0.8 | Monthly |
| `/signup` | 0.8 | Monthly |
| `/about` | 0.7 | Monthly |
| `/contact` | 0.7 | Monthly |
| `/privacy` | 0.6 | Quarterly |
| `/terms` | 0.6 | Quarterly |
| `/dashboard` | 0.5 | Daily |

## Adding New Pages

### 1. Update Sitemap Generator

Edit `scripts/generate-sitemap.js`:

```javascript
const routes = [
  // ... existing routes
  {
    path: '/new-page',
    changefreq: 'weekly',
    priority: 0.7,
    lastmod: TODAY
  }
]
```

### 2. Add SEO Config

Edit `src/utils/seo.ts`:

```typescript
export const seoConfig = {
  // ... existing configs
  newpage: {
    title: 'New Page - Aegis Legal',
    description: 'Description of new page',
    canonical: 'https://aegislegal.ai/new-page'
  }
}
```

### 3. Regenerate & Deploy

```bash
npm run generate-sitemap
npm run build
# Deploy
```

## SEO Meta Tags

### Current Tags
- Title (dynamic per page)
- Description (dynamic per page)
- Keywords
- Author
- Robots (index, follow)
- Canonical URL (dynamic)
- Open Graph (Facebook/LinkedIn)
- Twitter Card
- Theme color

### Updating Meta Tags

Meta tags update automatically when navigating between pages. The system uses `src/utils/seo.ts` to manage all SEO elements.

## Structured Data

Two JSON-LD schemas are injected on page load:

1. **Organization Schema** - Company information
2. **Software Application Schema** - Product information

Both are automatically added to every page.

## Robots.txt Rules

### Allowed
- `/` (homepage)
- `/about`
- `/contact`
- `/privacy`
- `/terms`
- `/login`
- `/signup`

### Blocked
- `/dashboard` (requires auth)
- `/chat` (private)
- `/api/*` (backend)
- All other authenticated areas

## Search Engine Submission

### Google Search Console
1. Go to: https://search.google.com/search-console
2. Add property: `aegislegal.ai`
3. Verify ownership
4. Submit sitemap: `https://aegislegal.ai/sitemap.xml`

### Bing Webmaster Tools
1. Go to: https://www.bing.com/webmasters
2. Add site: `aegislegal.ai`
3. Verify ownership
4. Submit sitemap: `https://aegislegal.ai/sitemap.xml`

## Testing URLs

### Sitemap
```
https://aegislegal.ai/sitemap.xml
```

### Robots.txt
```
https://aegislegal.ai/robots.txt
```

### Validation Tools
- Sitemap: https://www.xml-sitemaps.com/validate-xml-sitemap.html
- Robots: https://support.google.com/webmasters/answer/6062598
- Rich Results: https://search.google.com/test/rich-results
- Mobile-Friendly: https://search.google.com/test/mobile-friendly

## Monitoring

### Key Metrics
- Indexed pages (should be 8)
- Organic traffic
- Search rankings
- Click-through rate (CTR)
- Crawl errors

### Tools
- Google Search Console (primary)
- Google Analytics (traffic)
- Bing Webmaster Tools (secondary)

## Troubleshooting

### Sitemap not accessible
```bash
# Check file exists
ls -la public/sitemap.xml

# Regenerate
npm run generate-sitemap

# Rebuild
npm run build

# Check dist folder
ls -la dist/sitemap.xml
```

### Pages not indexed
1. Check robots.txt allows the page
2. Submit sitemap to Search Console
3. Request indexing manually
4. Wait 1-2 weeks for crawling

### SEO not updating
1. Clear browser cache
2. Check console for errors
3. Verify `src/utils/seo.ts` is imported
4. Check useEffect is running

## Best Practices

### ✅ Do
- Keep sitemap updated
- Use descriptive titles
- Write unique descriptions
- Update lastmod dates
- Monitor Search Console
- Fix crawl errors promptly

### ❌ Don't
- Block important pages in robots.txt
- Use duplicate content
- Stuff keywords
- Ignore mobile optimization
- Forget to submit sitemap
- Ignore search console warnings

## Quick Checklist

### Before Launch
- [x] Sitemap generated
- [x] Robots.txt configured
- [x] Meta tags added
- [x] Structured data added
- [x] Mobile-friendly
- [x] Fast loading

### After Launch
- [ ] Submit to Google
- [ ] Submit to Bing
- [ ] Set up Analytics
- [ ] Monitor indexing
- [ ] Track rankings
- [ ] Fix any errors

## Support

### Documentation
- Full guide: `SITEMAP_SEO_IMPLEMENTATION.md`
- This file: `SEO_QUICK_REFERENCE.md`

### Resources
- [Google Search Central](https://developers.google.com/search)
- [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmasters-guidelines-30fba23a)
- [Schema.org](https://schema.org/)

---

**Last Updated**: February 15, 2026
**Status**: Production Ready ✅
