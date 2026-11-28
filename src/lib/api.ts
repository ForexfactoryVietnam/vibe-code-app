// Network data sources. All are public, key-less JSON endpoints.

export const SITE = 'https://frogvu.com';

export const LINKS = {
  forum: `${SITE}/forums/`,
  calendarPage: `${SITE}/lich-kinh-te-tuan/`,
  video: `${SITE}/video/`,
  mt4Library: `${SITE}/thu-vien-mt4/`,
  botStore: `${SITE}/cua-hang-bot/`,
  telegram: 'https://t.me/Forexfactoryvietnam',
  youtube: 'https://www.youtube.com/@Frogvu',
  tiktok: 'https://www.tiktok.com/@frogvufx',
  privacy: `${SITE}/chinh-sach-quyen-rieng-tu/`,
};

async function getJson<T>(url: string, timeoutMs = 12000): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

// ---- Gold spot price -------------------------------------------------------

export type Quote = { price: number; updatedAt: string };

export async function fetchGold(): Promise<Quote> {
  const j = await getJson<{ price: number; updatedAt: string }>('https://api.gold-api.com/price/XAU');
  if (typeof j.price !== 'number') throw new Error('Bad gold quote');
  return { price: j.price, updatedAt: j.updatedAt };
}

// ---- Articles from frogvu.com (WordPress REST API) ------------------------

export type Post = { id: number; title: string; excerpt: string; link: string; date: string };

type WpPost = { id: number; date: string; link: string; title: { rendered: string }; excerpt: { rendered: string } };

export async function fetchPosts(page = 1): Promise<Post[]> {
  const url = `${SITE}/wp-json/wp/v2/posts?per_page=10&page=${page}&_fields=id,date,link,title,excerpt`;
  const rows = await getJson<WpPost[]>(url);
  return rows.map((r) => ({
    id: r.id,
    date: r.date,
    link: r.link,
    title: stripHtml(r.title.rendered),
    excerpt: stripHtml(r.excerpt.rendered).slice(0, 160),
  }));
}

// ---- Weekly economic calendar ---------------------------------------------

export type Impact = 'High' | 'Medium' | 'Low' | 'Holiday';
export type CalEvent = {
  id: string;
  title: string;
  country: string;
  date: string; // ISO with offset
  impact: Impact;
  forecast: string;
  previous: string;
};

type RawEvent = Omit<CalEvent, 'id'>;

export async function fetchCalendar(): Promise<CalEvent[]> {
  // Ưu tiên bản frogvu.com (đã đệm 30 phút, plugin frogvu-app-api); lỗi thì lấy thẳng nguồn gốc.
  let rows: RawEvent[];
  try {
    rows = await getJson<RawEvent[]>(`${SITE}/wp-json/frogvu/v1/calendar`);
    if (!Array.isArray(rows) || rows.length === 0) throw new Error('empty');
  } catch {
    rows = await getJson<RawEvent[]>('https://nfs.faireconomy.media/ff_calendar_thisweek.json');
  }
  return rows
    .map((r) => ({ ...r, id: `${r.date}|${r.country}|${r.title}` }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&hellip;|\[…\]|\[&hellip;\]/g, '…')
    .replace(/\s+/g, ' ')
    .trim();
}
