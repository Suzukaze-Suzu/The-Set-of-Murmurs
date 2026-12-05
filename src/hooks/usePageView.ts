// 路由级埋点：每进一个页面写一条 pageview（2026-12-05 丙案）
// 排除项全在 lib/pv.ts：博主会话、本机/预览、写作/登录/个人/报表、爬虫、自动化浏览器。
// 延迟 600ms 再发：预渲染直出后立刻跳走的那一下（bounce）不必留下记录，
// 也让首屏的网络请求先跑完，统计不跟字体/正文抢带宽。

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLocale } from '../i18n';
import { hasLocalSession, isBot, isLocalHost, sendHit, shouldTrack } from '../lib/pv';

export function usePageView(): void {
  const { pathname } = useLocation();
  const { locale } = useLocale();

  useEffect(() => {
    if (import.meta.env.DEV) return;
    if (typeof window === 'undefined') return;
    if (isLocalHost()) return; // 4181/4183 预览、本地开发一律不记
    if (!shouldTrack(pathname)) return;
    if (hasLocalSession()) return; // 博主自己的浏览不计
    if (isBot()) return;

    const timer = window.setTimeout(() => {
      void sendHit(pathname, locale);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [pathname, locale]);
}
