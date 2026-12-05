// ============================================================================
// 访客统计报表（2026-12-05 · 丙案）
// ----------------------------------------------------------------------------
// 只对博主开放：数据由 Supabase 函数 `pv_report` 返回，函数内部先按 auth.uid()
// 校验（不是博主直接 42501），前端这一层只是「没登录就别白跑一趟」。
// 样式只用 N1 样张已有的零件：.pagehead / .sec / .sec-head / .stats / .toc /
// .facts / .art-note。没有图表库、不新增色号（柱状图属于样张里没有的控件，
// 按纪律不自己发明）。
// 取数失败：显示失败提示，**不把上面的数字清空**，也不显示 0。
// ============================================================================

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { useLocale } from '../i18n';
import { usePageTitle } from '../hooks/usePageTitle';
import { fetchReport, type PvReport } from '../lib/pv';
import { formatCount } from '../lib/wordCount';
import { CATEGORY_META, type Article, type Category } from '../types';

type State = 'idle' | 'loading' | 'ok' | 'error' | 'forbidden';

/** 把库里存的路径翻成人话：文章/小说取标题，分类取中文名，其余用固定名 */
function pathLabel(path: string, articles: Article[], en: boolean): string {
  const L = (zh: string, e: string) => (en ? e : zh);
  const fixed: Record<string, string> = {
    '/': L('首页', 'Home'),
    '/articles': L('文章', 'Articles'),
    '/novels': L('书架', 'Bookshelf'),
    '/gallery': L('图集', 'Gallery'),
    '/guestbook': L('留言板', 'Guestbook'),
    '/friends': L('友链', 'Links'),
    '/about': L('关于', 'About'),
  };
  if (fixed[path]) return fixed[path];
  const art = /^\/article\/([^/]+)$/.exec(path);
  if (art) return articles.find((a) => a.id === art[1])?.title || path;
  const nov = /^\/novels\/([^/]+)(\/read)?$/.exec(path);
  if (nov) return articles.find((a) => a.id === nov[1])?.title || path;
  const cat = /^\/category\/([^/]+)$/.exec(path);
  if (cat) return CATEGORY_META[cat[1] as Category]?.label || path;
  return path;
}

function shortDay(date: string): string {
  const [, m, d] = (date || '').split('-');
  return m && d ? `${m}.${d}` : date;
}

export default function Stats() {
  const { isAdmin, loading } = useAuth();
  const { articles } = useArticles();
  const { locale } = useLocale();
  const en = locale === 'en';
  usePageTitle(en ? 'Stats' : '统计');

  const [state, setState] = useState<State>('idle');
  const [report, setReport] = useState<PvReport | null>(null);

  useEffect(() => {
    if (loading || !isAdmin) return;
    let alive = true;
    setState('loading');
    void fetchReport(14).then((r) => {
      if (!alive) return;
      if (r.ok) {
        setReport(r.report);
        setState('ok');
      } else {
        // 失败时保留上一次拿到的 report（若有），只把状态换成失败提示
        setState(r.reason === 'forbidden' ? 'forbidden' : 'error');
      }
    });
    return () => {
      alive = false;
    };
  }, [loading, isAdmin]);

  const T = {
    kicker: 'STATS',
    title: en ? 'Stats' : '统计',
    lede: en ? 'How many people have been here, and which pages they read.' : '有多少人来过，都看了哪些页。',
    denied: en ? 'Only the author can see the stats.' : '统计页只对博主开放。',
    loading: en ? 'Loading…' : '取数中…',
    error: en ? 'Could not load the numbers just now. Try again later.' : '这次没取回来（库没应或网络断了），稍后再看。',
    overview: en ? 'Overview' : '总览',
    todayViews: en ? 'views today' : '今日访问',
    todayVisitors: en ? 'visitors today' : '今日访客',
    week: en ? 'views this week' : '近七日访问',
    totalVisitors: en ? 'visitors in total' : '总访客',
    daily: en ? 'Last 14 days' : '近十四日',
    paths: en ? 'Pages' : '热门页面',
    refs: en ? 'Referrers' : '来源',
    langs: en ? 'By language' : '语言',
    times: en ? 'views' : '次',
    people: en ? 'people' : '人',
    empty: en ? 'No data yet — the counter starts today.' : '库还是空的——数字从今天开始长。',
    note: en
      ? 'PV = every page open; UV = one per browser per day. Your own visits, /write, /login, /profile, local previews and bots are not counted.'
      : '访问＝每打开一次算一次；访客＝同一浏览器一天算一位。博主自己、写作/登录/个人页、本机预览与爬虫都不计。',
  };

  const head = (
    <div className="pagehead">
      <div className="pagehead-txt">
        <div className="kicker">{T.kicker}</div>
        <h1>{T.title}</h1>
        <p className="lede">{T.lede}</p>
      </div>
    </div>
  );

  if (!loading && !isAdmin) {
    return (
      <>
        {head}
        <section className="sec">
          <p className="art-note">{T.denied}</p>
          <p className="art-note">
            <Link to="/login">{en ? 'Sign in' : '去登录'}</Link>
          </p>
        </section>
      </>
    );
  }

  const r = report;

  return (
    <>
      {head}

      {!r && (
        <section className="sec">
          <p className="art-note">{state === 'error' ? T.error : T.loading}</p>
        </section>
      )}

      {r && (
        <>
          <section className="sec">
            <div className="sec-head">
              <h2>{T.overview}</h2>
              <small>OVERVIEW</small>
            </div>
            <ul className="stats pv-stats">
              <li>
                <b>{formatCount(r.today.views)}</b>
                <span>{T.todayViews}</span>
              </li>
              <li>
                <b>{formatCount(r.today.visitors)}</b>
                <span>{T.todayVisitors}</span>
              </li>
              <li>
                <b>{formatCount(r.last7.views)}</b>
                <span>{T.week}</span>
              </li>
              <li>
                <b>{formatCount(r.total.visitors)}</b>
                <span>{T.totalVisitors}</span>
              </li>
            </ul>
            <p className="art-note">
              {r.since ? `${en ? 'since ' : '自 '}${r.since}${en ? '' : ' 起'} · ` : ''}
              {en ? '' : '累计访问 '}
              {formatCount(r.total.views)}
              {en ? ' views in total' : ' 次'}
            </p>
            {state === 'error' && <p className="art-note">{T.error}</p>}
          </section>

          <section className="sec">
            <div className="sec-head">
              <h2>{T.daily}</h2>
              <small>DAILY</small>
            </div>
            <ul className="toc pv-daily">
              {r.daily.map((d) => (
                <li key={d.date}>
                  <span className="tt">{shortDay(d.date)}</span>
                  <span className="go">
                    {formatCount(d.views)} {T.times} · {formatCount(d.visitors)} {T.people}
                  </span>
                </li>
              ))}
            </ul>
            {r.total.views === 0 && <p className="art-note">{T.empty}</p>}
          </section>

          <section className="sec">
            <div className="sec-head">
              <h2>{T.paths}</h2>
              <small>PAGES</small>
            </div>
            {r.paths.length === 0 ? (
              <p className="art-note">{T.empty}</p>
            ) : (
              <ul className="toc pv-paths">
                {r.paths.map((p, i) => (
                  <li key={p.path}>
                    <span className="no">{i + 1}</span>
                    <span className="tt">{pathLabel(p.path, articles, en)}</span>
                    <span className="go">
                      {formatCount(p.views)} {T.times} · {formatCount(p.visitors)} {T.people}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="sec">
            <div className="sec-head">
              <h2>{T.refs}</h2>
              <small>REFERRERS</small>
            </div>
            {r.refs.length === 0 ? (
              <p className="art-note">{en ? 'No outside links yet.' : '还没有从站外点进来的记录。'}</p>
            ) : (
              <ul className="toc pv-refs">
                {r.refs.map((x) => (
                  <li key={x.host}>
                    <span className="tt">{x.host}</span>
                    <span className="go">
                      {formatCount(x.views)} {T.times}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="sec">
            <div className="sec-head">
              <h2>{T.langs}</h2>
              <small>ZH / EN</small>
            </div>
            <dl className="facts">
              {r.langs.length === 0 ? (
                <div>
                  <dt>{en ? 'none' : '暂无'}</dt>
                  <dd>—</dd>
                </div>
              ) : (
                r.langs.map((l) => (
                  <div key={l.lang}>
                    <dt>{l.lang === 'en' ? 'English' : '中文'}</dt>
                    <dd>
                      {formatCount(l.views)} {T.times}
                    </dd>
                  </div>
                ))
              )}
            </dl>
            <p className="art-note">{T.note}</p>
          </section>
        </>
      )}
    </>
  );
}
