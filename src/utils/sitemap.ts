import {
  DESTINATIONS,
  HERO_IMAGE,
  TOUR_PACKAGES,
  type DestinationHighlight,
  type TourPackage,
} from '../data/tours';
import { BLOG_ARTICLES, type BlogArticle } from './blogArticles';
import { MULTI_COUNTRY_CIRCUITS, type MultiCountryCircuit } from './multiCountry';
import type { PageSectionId } from './travelLogic';

export const CANONICAL_SITE_URL = 'https://cradleandtrailstours.com';
export const DEFAULT_SITEMAP_LASTMOD = '2026-11-27';

export type SitemapChangeFreq =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never';

export interface SitemapImageEntry {
  loc: string;
  title: string;
  caption?: string;
}

export interface SitemapUrlEntry {
  path: string;
  loc: string;
  lastmod: string;
  changefreq: SitemapChangeFreq;
  priority: string;
  images: SitemapImageEntry[];
}

export interface ResolvedSeoRoute {
  canonicalPath: string;
  sectionId: PageSectionId;
  title: string;
  description: string;
  packageId?: string;
  destinationId?: string;
  circuitId?: string;
  articleId?: string;
  targetElementId?: string;
}

export const DESTINATION_SLUGS: Record<string, string> = {
  'dest-serengeti': 'serengeti',
  'dest-mara': 'maasai-mara',
  'dest-amboseli': 'amboseli',
  'dest-tsavo': 'tsavo',
  'dest-diani': 'diani-beach',
  'dest-wasini': 'wasini-island',
  'dest-watamu': 'watamu-malindi',
  'dest-lamu': 'lamu-mombasa',
};

const CIRCUIT_NAMES: Record<MultiCountryCircuit['id'], string> = {
  'classic-safari-beach': 'Classic East Africa Safari & Beach (Kenya + Tanzania)',
  'coastal-kilimanjaro-loop': 'Coastal & Kilimanjaro Loop (Mombasa to Serengeti & Zanzibar)',
  'big-five-gorillas': 'Big Five & Mountain Gorillas (Kenya + Uganda / Rwanda)',
  'grand-east-africa-loop': 'Grand East Africa Wildlife Loop (14–21 Days)',
};

const ARTICLE_TITLES: Record<string, string> = {
  'blog-migration-timing': 'Great Migration River Crossings: Month-by-Month Mara & Serengeti Guide',
  'blog-border-handovers': 'Isebania vs. Namanga: Seamless Kenya–Tanzania Border Safari Handovers',
  'blog-bush-to-beach': 'Bush-to-Beach Logistics: Pairing Maasai Mara With Diani & Wasini Island',
  'blog-packing-light-flights': '15 kg Soft-Duffel Rules for Wilson & Serengeti Bush Flights',
};

interface SectionPageMeta {
  path: string;
  sectionId: PageSectionId;
  title: string;
  description: string;
  changefreq: SitemapChangeFreq;
  priority: string;
  imagePath?: string;
  imageTitle?: string;
}

export const SECTION_PAGES: SectionPageMeta[] = [
  {
    path: '/',
    sectionId: 'home',
    title: 'Cradle and Trails Tours | Kenya & Serengeti Safaris',
    description:
      'Book Maasai Mara, Diani Beach, Amboseli & Serengeti safaris with Cradle and Trails Tours in Mombasa. Transparent resident & child rates, 30% deposit via M-Pesa, Card, or PayPal.',
    changefreq: 'weekly',
    priority: '1.0',
    imagePath: HERO_IMAGE,
    imageTitle: 'Cradle and Trails Tours 4x4 Safari in Maasai Mara, Kenya',
  },
  {
    path: '/packages',
    sectionId: 'packages',
    title: 'Safari & Coastal Tour Packages | Cradle and Trails Tours',
    description:
      'Explore all East Africa safari packages including Serengeti, Maasai Mara, Amboseli, Tsavo, Diani Beach, Wasini Island, and seasonal holiday tours.',
    changefreq: 'weekly',
    priority: '0.9',
    imagePath: '/src/assets/images/tour_serengeti_camp_1795267212152.jpg',
    imageTitle: 'Kenya & Tanzania Safari Tour Packages',
  },
  {
    path: '/destinations',
    sectionId: 'destinations',
    title: 'Major East Africa Travel Destinations | Cradle and Trails Tours',
    description:
      'Compare Serengeti, Maasai Mara, Amboseli, Tsavo, Diani Beach, Wasini Island, Watamu, Malindi, and Lamu safari and coastal destinations.',
    changefreq: 'weekly',
    priority: '0.9',
    imagePath: '/src/assets/images/pkg_amboseli_kili_1795268163117.jpg',
    imageTitle: 'East Africa Wildlife Parks and Indian Ocean Beaches',
  },
  {
    path: '/circuits',
    sectionId: 'packages',
    title: 'Multi-Country East Africa Safari Circuits | Cradle and Trails Tours',
    description:
      'Plan cross-border expeditions combining Kenya, Tanzania, Zanzibar, Uganda, and Rwanda with seamless border handovers and bush flights.',
    changefreq: 'weekly',
    priority: '0.8',
  },
  {
    path: '/maps',
    sectionId: 'maps',
    title: 'Interactive Safari Route Maps & Flight Pickup | Cradle and Trails Tours',
    description:
      'Inspect interactive East Africa park maps, airstrip transfers, road durations, and live flight arrival coordination.',
    changefreq: 'monthly',
    priority: '0.7',
  },
  {
    path: '/gallery',
    sectionId: 'gallery',
    title: 'Kenya & Tanzania Safari Photo Gallery | Cradle and Trails Tours',
    description:
      'Browse safari photography from Maasai Mara, Amboseli, Serengeti, Diani Beach, and historic Swahili Old Town in Mombasa and Lamu.',
    changefreq: 'monthly',
    priority: '0.6',
  },
  {
    path: '/guides',
    sectionId: 'blog',
    title: 'Safari Field Notes & Travel Planning Guides | Cradle and Trails Tours',
    description:
      'Read expert guides on Great Migration timing, Isebania and Namanga border crossings, bush-to-beach connections, and safari luggage rules.',
    changefreq: 'weekly',
    priority: '0.8',
  },
  {
    path: '/about',
    sectionId: 'about',
    title: 'About Cradle and Trails Tours & FAQs | Mombasa, Kenya',
    description:
      'Learn about Cradle and Trails Tours Ltd in Mombasa, transparent 30% deposits, KWS park rules, cancellation terms, and traveler FAQs.',
    changefreq: 'monthly',
    priority: '0.7',
  },
  {
    path: '/leadership',
    sectionId: 'leadership',
    title: 'Our Leadership Team in Mombasa | Cradle and Trails Tours',
    description:
      'Meet the Kenyan travel and operations directors leading Cradle and Trails Tours Ltd in Mombasa.',
    changefreq: 'monthly',
    priority: '0.7',
  },
  {
    path: '/requirements',
    sectionId: 'requirements',
    title: 'Kenya eTA, Tanzania Visas & Travel Requirements | Cradle and Trails Tours',
    description:
      'Essential entry checklist for East African safaris including Kenya eTA, Tanzania e-visa, Yellow Fever certificates, and AMREF evacuation cover.',
    changefreq: 'monthly',
    priority: '0.7',
  },
  {
    path: '/packing',
    sectionId: 'packing',
    title: 'Smart Safari & Beach Packing Assistant | Cradle and Trails Tours',
    description:
      'Generate a season-aware East African safari and coastal packing checklist tailored to 15 kg bush flight soft-duffel limits.',
    changefreq: 'monthly',
    priority: '0.6',
  },
  {
    path: '/book',
    sectionId: 'book',
    title: 'Book Your Safari & Calculate Rates | Cradle and Trails Tours',
    description:
      'Calculate transparent Non-Resident, East African Resident, Kenyan Citizen, and Child safari pricing and lock dates with a 30% deposit.',
    changefreq: 'weekly',
    priority: '0.9',
  },
];

export function normalizeBaseUrl(baseUrl?: string): string {
  const raw = (baseUrl ?? CANONICAL_SITE_URL).trim();
  if (!raw) return CANONICAL_SITE_URL;
  return raw.replace(/\/+$/, '');
}

export function buildAbsoluteUrl(baseUrl: string, routePath: string): string {
  const origin = normalizeBaseUrl(baseUrl);
  const cleanPath = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return cleanPath === '/' ? `${origin}/` : `${origin}${cleanPath}`;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getDestinationSlug(dest: Pick<DestinationHighlight, 'id' | 'name'>): string {
  if (DESTINATION_SLUGS[dest.id]) {
    return DESTINATION_SLUGS[dest.id];
  }
  return dest.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getPackagePath(pkg: Pick<TourPackage, 'id'>): string {
  return `/packages/${pkg.id}`;
}

export function getDestinationPath(dest: Pick<DestinationHighlight, 'id' | 'name'>): string {
  return `/destinations/${getDestinationSlug(dest)}`;
}

export function getCircuitPath(circuit: Pick<MultiCountryCircuit, 'id'>): string {
  return `/circuits/${circuit.id}`;
}

export function getArticlePath(article: Pick<BlogArticle, 'id'>): string {
  return `/guides/${article.id}`;
}

export function buildSitemapEntries(options?: {
  baseUrl?: string;
  lastMod?: string;
}): SitemapUrlEntry[] {
  const baseUrl = normalizeBaseUrl(options?.baseUrl);
  const defaultLastMod = options?.lastMod ?? DEFAULT_SITEMAP_LASTMOD;
  const entries: SitemapUrlEntry[] = [];
  const seenPaths = new Set<string>();

  const pushEntry = (entry: Omit<SitemapUrlEntry, 'loc'>) => {
    const normalizedPath =
      entry.path === '/' ? '/' : entry.path.replace(/\/+$/, '');
    if (seenPaths.has(normalizedPath)) return;
    seenPaths.add(normalizedPath);
    entries.push({
      ...entry,
      path: normalizedPath,
      loc: buildAbsoluteUrl(baseUrl, normalizedPath),
    });
  };

  for (const page of SECTION_PAGES) {
    pushEntry({
      path: page.path,
      lastmod: defaultLastMod,
      changefreq: page.changefreq,
      priority: page.priority,
      images: page.imagePath
        ? [
            {
              loc: buildAbsoluteUrl(baseUrl, page.imagePath),
              title: page.imageTitle ?? page.title,
            },
          ]
        : [],
    });
  }

  for (const pkg of TOUR_PACKAGES) {
    pushEntry({
      path: getPackagePath(pkg),
      lastmod: defaultLastMod,
      changefreq: 'weekly',
      priority: pkg.isBestSeller || pkg.isFeatured ? '0.9' : '0.8',
      images: [
        {
          loc: buildAbsoluteUrl(baseUrl, pkg.image),
          title: `${pkg.title} — ${pkg.regionLabel}`,
          caption: pkg.imageAlt,
        },
      ],
    });
  }

  for (const dest of DESTINATIONS) {
    pushEntry({
      path: getDestinationPath(dest),
      lastmod: defaultLastMod,
      changefreq: 'monthly',
      priority: '0.8',
      images: [
        {
          loc: buildAbsoluteUrl(baseUrl, dest.image),
          title: `${dest.name} (${dest.highlight})`,
          caption: dest.imageAlt,
        },
      ],
    });
  }

  for (const circuit of MULTI_COUNTRY_CIRCUITS) {
    pushEntry({
      path: getCircuitPath(circuit),
      lastmod: defaultLastMod,
      changefreq: 'monthly',
      priority: '0.8',
      images: [],
    });
  }

  for (const article of BLOG_ARTICLES) {
    pushEntry({
      path: getArticlePath(article),
      lastmod: article.publishedIso || defaultLastMod,
      changefreq: 'monthly',
      priority: '0.7',
      images: [
        {
          loc: buildAbsoluteUrl(baseUrl, article.image),
          title: ARTICLE_TITLES[article.id] ?? article.id,
          caption: article.imageAlt,
        },
      ],
    });
  }

  return entries;
}

export function generateSitemapXml(options?: {
  baseUrl?: string;
  lastMod?: string;
}): string {
  const entries = buildSitemapEntries(options);
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ];

  for (const entry of entries) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(entry.loc)}</loc>`);
    lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    lines.push(`    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`);
    lines.push(`    <priority>${escapeXml(entry.priority)}</priority>`);
    for (const img of entry.images) {
      lines.push('    <image:image>');
      lines.push(`      <image:loc>${escapeXml(img.loc)}</image:loc>`);
      lines.push(`      <image:title>${escapeXml(img.title)}</image:title>`);
      if (img.caption) {
        lines.push(`      <image:caption>${escapeXml(img.caption)}</image:caption>`);
      }
      lines.push('    </image:image>');
    }
    lines.push('  </url>');
  }

  lines.push('</urlset>');
  return `${lines.join('\n')}\n`;
}

export function resolveSeoRoute(pathname: string): ResolvedSeoRoute {
  const cleanPath =
    (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

  const homePage = SECTION_PAGES[0];
  if (cleanPath === '/') {
    return {
      canonicalPath: '/',
      sectionId: 'home',
      title: homePage.title,
      description: homePage.description,
    };
  }

  const matchedSection = SECTION_PAGES.find((page) => page.path === cleanPath);
  if (matchedSection) {
    return {
      canonicalPath: matchedSection.path,
      sectionId: matchedSection.sectionId,
      title: matchedSection.title,
      description: matchedSection.description,
      targetElementId:
        matchedSection.path === '/circuits'
          ? 'multi-country-circuits'
          : matchedSection.sectionId,
    };
  }

  if (cleanPath.startsWith('/packages/')) {
    const pkgId = cleanPath.slice('/packages/'.length);
    const pkg = TOUR_PACKAGES.find((item) => item.id === pkgId);
    if (pkg) {
      return {
        canonicalPath: getPackagePath(pkg),
        sectionId: 'packages',
        packageId: pkg.id,
        title: `${pkg.title} (${pkg.durationLabel}) | Cradle and Trails Tours`,
        description: pkg.summary,
        targetElementId: `package-card-${pkg.id}`,
      };
    }
  }

  if (cleanPath.startsWith('/destinations/')) {
    const slug = cleanPath.slice('/destinations/'.length);
    const dest = DESTINATIONS.find(
      (item) => getDestinationSlug(item) === slug || item.id === slug
    );
    if (dest) {
      return {
        canonicalPath: getDestinationPath(dest),
        sectionId: 'destinations',
        destinationId: dest.id,
        packageId: dest.recommendedPackageId,
        title: `${dest.name} Safari & Travel Guide | Cradle and Trails Tours`,
        description: dest.description,
        targetElementId: `destination-card-${dest.id}`,
      };
    }
  }

  if (cleanPath.startsWith('/circuits/')) {
    const circuitId = cleanPath.slice('/circuits/'.length);
    const circuit = MULTI_COUNTRY_CIRCUITS.find((item) => item.id === circuitId);
    if (circuit) {
      return {
        canonicalPath: getCircuitPath(circuit),
        sectionId: 'packages',
        circuitId: circuit.id,
        packageId: circuit.linkedPackageId,
        title: `${CIRCUIT_NAMES[circuit.id]} | Cradle and Trails Tours`,
        description: `${circuit.idealDurationEn} route covering ${circuit.routeStopsEn.join(', ')}.`,
        targetElementId: `circuit-card-${circuit.id}`,
      };
    }
  }

  if (cleanPath.startsWith('/guides/')) {
    const articleId = cleanPath.slice('/guides/'.length);
    const article = BLOG_ARTICLES.find((item) => item.id === articleId);
    if (article) {
      const articleTitle = ARTICLE_TITLES[article.id] ?? article.id;
      return {
        canonicalPath: getArticlePath(article),
        sectionId: 'blog',
        articleId: article.id,
        packageId: article.recommendedPackageId,
        title: `${articleTitle} | Cradle and Trails Tours`,
        description: `${articleTitle} — practical East African safari field notes from Cradle and Trails Tours.`,
        targetElementId: `blog-card-${article.id}`,
      };
    }
  }

  return {
    canonicalPath: '/',
    sectionId: 'home',
    title: homePage.title,
    description: homePage.description,
  };
}
