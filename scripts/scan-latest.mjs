/* Zero-dependency live scanner for Grade 6–12 Math documents from thcs.toanmath.com & toanmath.com */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../data/library-latest.js');

const TYPE_PRIORITY = {
  'de-thi-thu': 6,
  'de-hk1': 5,
  'de-hk2': 5,
  'de-giua-ky': 4,
  'de-hsg': 3,
  'de-cuong': 2,
  'tai-lieu': 1,
};

const SOURCES = [
  {
    name: 'thcs.toanmath.com',
    base: 'https://thcs.toanmath.com',
    grades: {
      6: { 48: 'de-hk1', 60: 'de-giua-ky', 86: 'de-cuong', 54: 'tai-lieu', 19: 'de-hk2', 38: 'de-hsg' },
      7: { 46: 'de-hk1', 61: 'de-giua-ky', 85: 'de-cuong', 11: 'tai-lieu', 18: 'de-hk2', 40: 'de-hsg' },
      8: { 50: 'de-hk1', 62: 'de-giua-ky', 82: 'de-cuong', 52: 'tai-lieu', 17: 'de-hk2', 35: 'de-hsg' },
      9: { 42: 'de-hk1', 63: 'de-giua-ky', 79: 'de-cuong', 3: 'tai-lieu', 13: 'de-thi-thu', 15: 'de-hsg' },
    },
  },
  {
    name: 'toanmath.com',
    base: 'https://toanmath.com',
    grades: {
      10: { 55: 'de-hk1', 274: 'de-giua-ky', 325: 'de-cuong', 8: 'tai-lieu', 35: 'de-hk2', 46: 'de-hsg' },
      11: { 54: 'de-hk1', 273: 'de-giua-ky', 322: 'de-cuong', 9: 'tai-lieu', 38: 'de-hk2', 45: 'de-hsg' },
      12: { 56: 'de-hk1', 272: 'de-giua-ky', 319: 'de-cuong', 2: 'tai-lieu', 23: 'de-thi-thu', 31: 'de-hsg' },
    },
  },
];

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '–', mdash: '—', hellip: '…', lsquo: "'", rsquo: "'",
  ldquo: '"', rdquo: '"', middot: '·', times: '×',
};

function decodeEntities(str) {
  return String(str || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(parseInt(num, 10)))
    .replace(/&([a-zA-Z]+);/g, (m, name) => (NAMED_ENTITIES[name] !== undefined ? NAMED_ENTITIES[name] : m));
}

function stripHtml(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
}

function extractPdfUrl(html) {
  const s = String(html || '');
  // Match wonderplugin-pdf-embed viewer file=...
  const viewerMatch = s.match(/[?&]file=(https%3A%2F%2F[^&"'\s<>]+\.pdf)/i);
  if (viewerMatch) {
    try {
      return decodeURIComponent(viewerMatch[1]);
    } catch {}
  }
  const directMatch = s.match(/https?:\/\/[^"'\s<>]+\.pdf/i);
  if (directMatch) return decodeEntities(directMatch[0]);
  return '';
}

async function fetchJsonWithRetry(url, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 14000);
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Toan612Scanner/1.0)' },
        signal: controller.signal,
      });
      clearTimeout(t);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (i === retries) {
        console.warn(`WARN failed ${url}: ${err.message}`);
        return [];
      }
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  return [];
}

async function runPool(tasks, concurrency = 4) {
  const results = [];
  let idx = 0;
  async function worker() {
    while (idx < tasks.length) {
      const current = idx++;
      results[current] = await tasks[current]();
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, worker));
  return results;
}

async function main() {
  const jobs = [];
  for (const src of SOURCES) {
    for (const [gradeStr, catMap] of Object.entries(src.grades)) {
      const grade = Number(gradeStr);
      for (const [catId, docType] of Object.entries(catMap)) {
        const url = `${src.base}/wp-json/wp/v2/posts?categories=${catId}&per_page=8&_fields=id,date,title,link,excerpt,content`;
        jobs.push(() =>
          fetchJsonWithRetry(url).then((posts) => ({
            source: src.name,
            grade,
            docType,
            posts: Array.isArray(posts) ? posts : [],
          }))
        );
      }
    }
  }

  console.log(`Scanning ${jobs.length} categories from toanmath.com & thcs.toanmath.com...`);
  const batches = await runPool(jobs, 4);

  const byLink = new Map();
  for (const batch of batches) {
    if (!batch) continue;
    for (const p of batch.posts) {
      if (!p || !p.link || !p.title) continue;
      const title = stripHtml(p.title.rendered);
      if (!title) continue;
      const rawExcerpt = stripHtml(p.excerpt?.rendered || '');
      const excerpt = rawExcerpt.length > 175 ? rawExcerpt.slice(0, 172).trimEnd() + '…' : rawExcerpt;
      const pdfUrl = extractPdfUrl(p.content?.rendered || '');
      const item = {
        id: `${batch.source.startsWith('thcs') ? 'thcs' : 'thpt'}_${p.id}`,
        grade: batch.grade,
        type: batch.docType,
        title,
        excerpt,
        date: String(p.date || '').slice(0, 10),
        link: p.link,
        pdfUrl,
        source: batch.source,
      };
      const existing = byLink.get(p.link);
      if (!existing) {
        byLink.set(p.link, item);
      } else {
        const oldPrio = TYPE_PRIORITY[existing.type] || 0;
        const newPrio = TYPE_PRIORITY[item.type] || 0;
        if (newPrio > oldPrio) {
          byLink.set(p.link, { ...item, pdfUrl: item.pdfUrl || existing.pdfUrl });
        } else if (!existing.pdfUrl && item.pdfUrl) {
          existing.pdfUrl = item.pdfUrl;
        }
      }
    }
  }

  const items = Array.from(byLink.values()).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const byGrade = {};
  for (let g = 6; g <= 12; g++) byGrade[g] = 0;
  items.forEach((it) => { byGrade[it.grade] = (byGrade[it.grade] || 0) + 1; });

  const payload = {
    updatedAt: new Date().toISOString(),
    totalCount: items.length,
    byGrade,
    sources: SOURCES.map((s) => s.name),
    items,
  };

  const outJs = `/* Auto-generated by scripts/scan-latest.mjs — do not edit manually */\nwindow.LIBRARY_LATEST = ${JSON.stringify(payload, null, 2)};\n`;
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, outJs, 'utf8');
  console.log(`Saved ${items.length} unique documents to ${OUT_FILE}`);
  console.log('By grade:', byGrade);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
