// Tells the search engines that take part in IndexNow (Bing, Yandex, Naver, Seznam and others) which of our public addresses are new or changed.
// Google does not take part: it reads the sitemap. Only addresses of this site are sent, nothing about visitors.
import { SITE } from './shell.js';

const KEY = '9cb93f533cdc843af3e274c57dc31fc9'; // not a secret: the file public/9cb93f533cdc843af3e274c57dc31fc9.txt proves that the site is ours
export async function announce(paths) {
  const urlList = [...new Set(paths)].map((p) => SITE + p); if (!urlList.length || (process.env.VERCEL_ENV !== 'production' && !process.env.INDEXNOW)) return null;
  try { const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }), signal: AbortSignal.timeout(8000) }); return r.status; } catch { return null; }
}
