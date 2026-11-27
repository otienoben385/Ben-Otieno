import type { LanguageCode } from './travelLogic';

export type BlogCategory = 'all' | 'wildlife' | 'borders' | 'coast';

export interface BlogArticle {
  id: string;
  category: Exclude<BlogCategory, 'all'>;
  publishedIso: string;
  readMinutes: number;
  authorName: string;
  image: string;
  imageAlt: string;
  recommendedPackageId: string;
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'blog-migration-timing',
    category: 'wildlife',
    publishedIso: '2026-10-18',
    readMinutes: 5,
    authorName: 'Cradle and Trails Tours',
    image: '/src/assets/images/hero_kenya_mara_1795268160994.jpg',
    imageAlt:
      '4x4 safari Land Cruiser crossing golden Masai Mara plains beneath acacia trees',
    recommendedPackageId: 'kenya-tanzania-combo',
  },
  {
    id: 'blog-border-handovers',
    category: 'borders',
    publishedIso: '2026-10-29',
    readMinutes: 4,
    authorName: 'Cradle and Trails Tours',
    image: '/src/assets/images/tour_serengeti_camp_1795267212152.jpg',
    imageAlt:
      'Canvas safari camp tucked under Serengeti acacia trees overlooking plains at dusk',
    recommendedPackageId: 'serengeti-tanzania',
  },
  {
    id: 'blog-bush-to-beach',
    category: 'coast',
    publishedIso: '2026-11-05',
    readMinutes: 4,
    authorName: 'Cradle and Trails Tours',
    image: '/src/assets/images/pkg_diani_beach_1795268161649.jpg',
    imageAlt:
      'Traditional wooden dhow sailing off white coral sands in Diani Beach, Kenya',
    recommendedPackageId: 'bush-beach-combo',
  },
  {
    id: 'blog-packing-light-flights',
    category: 'wildlife',
    publishedIso: '2026-11-12',
    readMinutes: 3,
    authorName: 'Cradle and Trails Tours',
    image: '/src/assets/images/pkg_amboseli_kili_1795268163117.jpg',
    imageAlt:
      'Elephant herd crossing Amboseli grasslands beneath snow-capped Mount Kilimanjaro',
    recommendedPackageId: 'bush-safari',
  },
];

export function filterBlogArticles(
  articles: BlogArticle[],
  category: BlogCategory
): BlogArticle[] {
  if (category === 'all') return articles;
  return articles.filter((article) => article.category === category);
}

export function formatBlogPublishedDate(
  isoDate: string,
  language: LanguageCode
): string {
  const parsed = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  const localeMap: Record<LanguageCode, string> = {
    en: 'en-US',
    sw: 'sw-KE',
    fr: 'fr-FR',
    de: 'de-DE',
  };

  return new Intl.DateTimeFormat(localeMap[language], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}
