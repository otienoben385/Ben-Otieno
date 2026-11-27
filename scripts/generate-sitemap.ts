import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CANONICAL_SITE_URL, generateSitemapXml } from '../src/utils/sitemap';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const outputPath = path.join(projectRoot, 'public', 'sitemap.xml');

const xml = generateSitemapXml({ baseUrl: CANONICAL_SITE_URL });
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, xml, 'utf8');

console.log(`Generated ${outputPath} (${xml.length} bytes)`);
