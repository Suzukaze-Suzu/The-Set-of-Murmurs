// ============================================================================
// 访客统计（2026-12-05 · 丙案）
// ----------------------------------------------------------------------------
// 写入：浏览器算出一个随机 visitor（localStorage），经**已有的同源代理**
//       `/api/sb` → `rpc/pv_hit` 落库。不新增 Vercel 函数、不加新依赖。
// 读取：公开总数＝视图 `pv_totals`（anon GET 吃 /api/sb 的 300s 边缘缓存）；
//       明细＝`rpc/pv_report`（服务端用 auth.uid() 校验博主，不是博主直接 42501）。
//
// 隐私：不存 IP、不存完整 UA、不写 cookie；只留随机 visitor + 路径 + 语言
//       + 来源域名 + 日期。visitor 只在本机 localStorage 里，无法反查到人。
//
// 纪律：取数失败**绝不显示 0**（见 `readCachedTotals`：失败就退回上次成功的
//       值，连上次都没有就让调用方不渲染这一枚）。
// ============================================================================

import { supabase } from './supabase';

const ID_KEY = 'murmurs_pv_id';
const CACHE_KEY = 'murmurs_pv_last';

export interface PvNums {
  views: number;
  visitors: number;
}
export interface PvDayNums extends PvNums {
  date: string;
}
export interface PvReport {
  days: number;
  today: PvNums;
  yesterday: PvNums;
  last7: PvNums;
  total: PvNums;
  since: string | null;
  daily: PvDayNums[];
  paths: { path: string; views: number; visitors: number }[];
  refs: { host: string; views: number }[];
  langs: { lang: string; views: number }[];
}

/** 不进统计的页面：博主自己的界面（写作/登录/个人/报表）与任何 `/api` 之外的私页 */
const SKIP_PREFIX = ['/write', '/login', '/profile', '/stats'];

/** UA 里的爬虫/预览器特征（不跑 JS 的爬虫本来就不会触发，这里挡的是会跑 JS 的那批） */
const BOT_RE =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|headless|python-requests|curl\/|wget|go-http-client|bytespider|petalbot|yandex|semrush|ahrefs|mj12|scrapy|feedfetcher|preview|lighthouse|pingdom|uptime/i;

function randomId(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* 老浏览器兜底 */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** 浏览器身份：首次访问生成，之后一直沿用（换浏览器/清缓存就是新访客，这与其它统计同口径） */
export function getVisitorId(): string | null {
  try {
    const ls = window.localStorage;
    const old = ls.getItem(ID_KEY);
    if (old && /^[0-9a-zA-Z-]{8,64}$/.test(old)) return old;
    const id = randomId().replace(/[^0-9a-zA-Z-]/g, '');
    ls.setItem(ID_KEY, id);
    return id;
  } catch {
    return null;
  }
}

/** 有没有登录会话：同步查 localStorage（与 lib/supabase.ts 同一判据，零网络） */
export function hasLocalSession(): boolean {
  try {
    const ls = window.localStorage;
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i) || '';
      if (k.startsWith('sb-') && k.includes('-auth-token')) return true;
    }
  } catch {
    /* 隐私模式下 localStorage 可能抛错 */
  }
  return false;
}

export function isLocalHost(host = window.location.hostname): boolean {
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.local');
}

export function isBot(ua = navigator.userAgent): boolean {
  if (BOT_RE.test(ua)) return true;
  // 无头浏览器（自动化验收）不计入真访客
  return Boolean((navigator as Navigator & { webdriver?: boolean }).webdriver);
}

export function shouldTrack(pathname: string): boolean {
  return !SKIP_PREFIX.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function normalizePath(pathname: string): string {
  let p = (pathname || '/').split('?')[0].split('#')[0];
  if (!p.startsWith('/')) p = `/${p}`;
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p.slice(0, 160) || '/';
}

function referrerHost(): string | null {
  try {
    const ref = document.referrer;
    if (!ref) return null;
    const u = new URL(ref);
    if (u.hostname === window.location.hostname) return null; // 站内跳转＝直接进入
    return u.hostname.slice(0, 80);
  } catch {
    return null;
  }
}

/** 写一条 pageview（失败静默：统计不该影响页面） */
export async function sendHit(pathname: string, lang: 'zh' | 'en'): Promise<void> {
  const visitor = getVisitorId();
  if (!visitor) return;
  try {
    await supabase.rpc('pv_hit', {
      p_visitor: visitor,
      p_path: normalizePath(pathname),
      p_lang: lang === 'en' ? 'en' : 'zh',
      p_ref: referrerHost(),
    });
  } catch {
    /* 墙/库挂/额度超：丢掉这一次，不打扰读者 */
  }
}

function toTotals(v: unknown): PvNums | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const views = Number(o.views);
  const visitors = Number(o.visitors);
  if (!Number.isFinite(views) || !Number.isFinite(visitors)) return null;
  return { views, visitors };
}

/** 上次成功拿到的总数（库挂时用它兜底，绝不显示 0） */
export function readCachedTotals(): PvNums | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return toTotals(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function fetchTotals(): Promise<PvNums | null> {
  try {
    const { data, error } = await supabase.from('pv_totals').select('views,visitors').maybeSingle();
    if (error) return null;
    const t = toTotals(data);
    if (t) {
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(t));
      } catch {
        /* 隐私模式 */
      }
    }
    return t;
  } catch {
    return null;
  }
}

export type PvReportResult =
  | { ok: true; report: PvReport }
  | { ok: false; reason: 'forbidden' | 'error' };

/** 明细报表（只有博主能拿到；返回 42501 表示没登录或不是博主） */
export async function fetchReport(days = 14): Promise<PvReportResult> {
  try {
    const { data, error } = await supabase.rpc('pv_report', { p_days: days });
    if (error) {
      return { ok: false, reason: error.code === '42501' ? 'forbidden' : 'error' };
    }
    return { ok: true, report: data as PvReport };
  } catch {
    return { ok: false, reason: 'error' };
  }
}
