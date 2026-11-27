import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENRICHED_GALLERY_PHOTOS,
  filterGalleryPhotos,
  resolveAdjacentGalleryPhoto,
} from './galleryCatalog';
import {
  BLOG_ARTICLES,
  filterBlogArticles,
  formatBlogPublishedDate,
} from './blogArticles';

test('filterGalleryPhotos and resolveAdjacentGalleryPhoto cycle cleanly across categories', () => {
  assert.equal(filterGalleryPhotos(ENRICHED_GALLERY_PHOTOS, 'all').length, 6);
  const bushPhotos = filterGalleryPhotos(ENRICHED_GALLERY_PHOTOS, 'bush');
  const coastPhotos = filterGalleryPhotos(ENRICHED_GALLERY_PHOTOS, 'coast');
  const teamPhotos = filterGalleryPhotos(ENRICHED_GALLERY_PHOTOS, 'team');

  assert.ok(bushPhotos.length >= 2);
  assert.ok(coastPhotos.length >= 2);
  assert.ok(teamPhotos.length >= 1);

  const first = bushPhotos[0];
  const prevFromFirst = resolveAdjacentGalleryPhoto(bushPhotos, first.id, 'prev');
  assert.equal(prevFromFirst?.id, bushPhotos[bushPhotos.length - 1].id);

  const nextFromLast = resolveAdjacentGalleryPhoto(
    bushPhotos,
    bushPhotos[bushPhotos.length - 1].id,
    'next'
  );
  assert.equal(nextFromLast?.id, first.id);
});

test('filterBlogArticles filters articles by topic and formats dates cleanly across languages', () => {
  assert.equal(filterBlogArticles(BLOG_ARTICLES, 'all').length, 4);
  assert.ok(filterBlogArticles(BLOG_ARTICLES, 'wildlife').length >= 2);
  assert.equal(filterBlogArticles(BLOG_ARTICLES, 'borders').length, 1);
  assert.equal(filterBlogArticles(BLOG_ARTICLES, 'coast').length, 1);

  assert.match(formatBlogPublishedDate('2026-10-18', 'en'), /2026/);
  assert.match(formatBlogPublishedDate('2026-10-18', 'fr'), /2026/);
  assert.match(formatBlogPublishedDate('2026-10-18', 'de'), /2026/);
  assert.match(formatBlogPublishedDate('2026-10-18', 'sw'), /2026/);
});
