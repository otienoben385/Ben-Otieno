import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { DESTINATIONS, TOUR_PACKAGES } from '../data/tours';
import { BLOG_ARTICLES } from './blogArticles';
import { MULTI_COUNTRY_CIRCUITS } from './multiCountry';
import {
  CANONICAL_SITE_URL,
  SECTION_PAGES,
  buildSitemapEntries,
  escapeXml,
  generateSitemapXml,
  getArticlePath,
  getCircuitPath,
  getDestinationPath,
  getPackagePath,
  resolveSeoRoute,
} from './sitemap';

test('escapeXml escapes special XML characters safely', () => {
  assert.equal(
    escapeXml(`Kenya & Tanzania "Safari" <100%> 'Best'`),
    'Kenya &amp; Tanzania &quot;Safari&quot; &lt;100%&gt; &apos;Best&apos;'
  );
});

test('buildSitemapEntries includes all section pages, packages, destinations, circuits, and guides without duplicates or hash fragments', () => {
  const entries = buildSitemapEntries();
  const expectedTotal =
    SECTION_PAGES.length +
    TOUR_PACKAGES.length +
    DESTINATIONS.length +
    MULTI_COUNTRY_CIRCUITS.length +
    BLOG_ARTICLES.length;

  assert.equal(entries.length, expectedTotal);

  const uniqueLocs = new Set(entries.map((entry) => entry.loc));
  assert.equal(uniqueLocs.size, entries.length);

  for (const entry of entries) {
    assert.ok(entry.loc.startsWith(CANONICAL_SITE_URL));
    assert.ok(!entry.loc.includes('#'), `Unexpected hash fragment in ${entry.loc}`);
    assert.match(entry.lastmod, /^\d{4}-\d{2}-\d{2}$/);
    const priority = Number(entry.priority);
    assert.ok(priority >= 0.1 && priority <= 1.0);
  }

  for (const pkg of TOUR_PACKAGES) {
    assert.ok(
      uniqueLocs.has(`${CANONICAL_SITE_URL}${getPackagePath(pkg)}`),
      `Missing package URL for ${pkg.id}`
    );
  }

  for (const dest of DESTINATIONS) {
    assert.ok(
      uniqueLocs.has(`${CANONICAL_SITE_URL}${getDestinationPath(dest)}`),
      `Missing destination URL for ${dest.id}`
    );
  }

  for (const circuit of MULTI_COUNTRY_CIRCUITS) {
    assert.ok(
      uniqueLocs.has(`${CANONICAL_SITE_URL}${getCircuitPath(circuit)}`),
      `Missing circuit URL for ${circuit.id}`
    );
  }

  for (const article of BLOG_ARTICLES) {
    assert.ok(
      uniqueLocs.has(`${CANONICAL_SITE_URL}${getArticlePath(article)}`),
      `Missing blog guide URL for ${article.id}`
    );
  }
});

test('generateSitemapXml outputs valid XML declaration, namespaces, image entries, and escaped ampersands', () => {
  const xml = generateSitemapXml();
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));
  assert.ok(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
  assert.ok(xml.includes('</urlset>'));
  assert.ok(xml.includes('<image:image>'));
  assert.ok(xml.includes('Kenya &amp; Tanzania Combo'));
  assert.ok(!xml.includes(' & '));
});

test('resolveSeoRoute maps package, destination, circuit, guide, and fallback paths accurately', () => {
  const pkgRoute = resolveSeoRoute('/packages/bush-beach-combo/');
  assert.equal(pkgRoute.sectionId, 'packages');
  assert.equal(pkgRoute.packageId, 'bush-beach-combo');
  assert.equal(pkgRoute.canonicalPath, '/packages/bush-beach-combo');
  assert.match(pkgRoute.title, /Bush & Beach Combo/);

  const destRoute = resolveSeoRoute('/destinations/maasai-mara');
  assert.equal(destRoute.sectionId, 'destinations');
  assert.equal(destRoute.destinationId, 'dest-mara');
  assert.equal(destRoute.packageId, 'bush-beach-combo');

  const circuitRoute = resolveSeoRoute('/circuits/classic-safari-beach');
  assert.equal(circuitRoute.sectionId, 'packages');
  assert.equal(circuitRoute.circuitId, 'classic-safari-beach');

  const guideRoute = resolveSeoRoute('/guides/blog-migration-timing');
  assert.equal(guideRoute.sectionId, 'blog');
  assert.equal(guideRoute.articleId, 'blog-migration-timing');

  const unknownRoute = resolveSeoRoute('/non-existent-path');
  assert.equal(unknownRoute.canonicalPath, '/');
  assert.equal(unknownRoute.sectionId, 'home');
});

test('public/sitemap.xml exists on disk and stays synchronized with generateSitemapXml()', () => {
  const sitemapPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
  assert.ok(fs.existsSync(sitemapPath), 'public/sitemap.xml must exist');
  const diskXml = fs.readFileSync(sitemapPath, 'utf8');
  assert.equal(diskXml, generateSitemapXml());
});
