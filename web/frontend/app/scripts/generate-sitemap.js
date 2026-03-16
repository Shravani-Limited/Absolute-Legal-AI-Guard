#!/usr/bin/env node

/**
 * Dynamic Sitemap Generator for Aegis Legal
 * 
 * Generates sitemap.xml based on application routes
 * Run: node scripts/generate-sitemap.js
 */

import { writeFileSync } from 'fs';
import { resolve } from 'path';

const DOMAIN = 'https://aegislegal.ai';
const TODAY = new Date().toISOString().split('T')[0];

// Define all public routes with their properties
const routes = [
  {
    path: '/',
    changefreq: 'weekly',
    priority: 1.0,
    lastmod: TODAY
  },
  {
    path: '/login',
    changefreq: 'monthly',
    priority: 0.8,
    lastmod: TODAY
  },
  {
    path: '/signup',
    changefreq: 'monthly',
    priority: 0.8,
    lastmod: TODAY
  },
  {
    path: '/about',
    changefreq: 'monthly',
    priority: 0.7,
    lastmod: TODAY
  },
  {
    path: '/contact',
    changefreq: 'monthly',
    priority: 0.7,
    lastmod: TODAY
  },
  {
    path: '/privacy',
    changefreq: 'quarterly',
    priority: 0.6,
    lastmod: TODAY
  },
  {
    path: '/terms',
    changefreq: 'quarterly',
    priority: 0.6,
    lastmod: TODAY
  },
  // Dashboard pages (lower priority - require auth)
  {
    path: '/dashboard',
    changefreq: 'daily',
    priority: 0.5,
    lastmod: TODAY
  }
];

// Generate XML sitemap
function generateSitemap() {
  const urls = routes.map(route => `
  <url>
    <loc>${DOMAIN}${route.path}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">${urls}
</urlset>`;

  return sitemap;
}

// Write sitemap to public directory
function writeSitemap() {
  const sitemap = generateSitemap();
  const outputPath = resolve(process.cwd(), 'public', 'sitemap.xml');
  
  try {
    writeFileSync(outputPath, sitemap, 'utf-8');
    console.log('✅ Sitemap generated successfully!');
    console.log(`📍 Location: ${outputPath}`);
    console.log(`📊 Total URLs: ${routes.length}`);
  } catch (error) {
    console.error('❌ Error generating sitemap:', error);
    process.exit(1);
  }
}

// Run the generator
writeSitemap();
