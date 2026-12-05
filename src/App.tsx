import { BrowserRouter, Routes, Route, Navigate, Outlet, useOutletContext } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ArticleProvider } from './context/ArticleProvider';
import { CommentProvider } from './context/CommentContext';
import { ProfileProvider } from './context/ProfileContext';
import { AboutProvider } from './context/AboutContext';
import { FooterProvider } from './context/SiteTextContext';
import { ThemeProvider } from './context/ThemeContext';
import { GalleryProvider } from './context/GalleryContext';
import { FriendLinkProvider } from './context/FriendLinkContext';
import { TranslationProvider } from './context/TranslationContext';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import { LocaleProvider, localeFromPath, basenameFor, useT } from './i18n';

// ★ 英文版（路线 B，2026-09-21）★
// 语言**只由 URL 决定**：/en 前缀＝英文线，其余＝中文线（原样不动）。
// 用 react-router 的 basename 承载语言前缀，于是下面所有 <Route path="/articles" />
// 与页面里现存的 <Link to="/articles"> 都自动变成 /en/articles——全站路由代码零改动。
// 切语言＝换 URL（整页跳转）。不做前端静默切语言：一个 URL 只能对应一种语言，
// 否则分享出去的链接会随对方浏览器语言变样，hreflang 也会自相矛盾。
const LOCALE = localeFromPath(typeof window === 'undefined' ? '/' : window.location.pathname);

// 路由级代码分割：重页面（Markdown/KaTeX/编辑器/阅读器等）按需加载，减小首屏体积
const Home = lazy(() => import('./pages/Home'));
const Articles = lazy(() => import('./pages/Articles'));
const SectionPage = lazy(() => import('./pages/SectionPage'));
const Novels = lazy(() => import('./pages/Novels'));
const NovelDetail = lazy(() => import('./pages/NovelDetail'));
const NovelRead = lazy(() => import('./pages/NovelRead'));
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'));
const Write = lazy(() => import('./pages/Write'));
const Translations = lazy(() => import('./pages/Translations'));
const About = lazy(() => import('./pages/About'));
const Guestbook = lazy(() => import('./pages/Guestbook'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Friends = lazy(() => import('./pages/Friends'));
const Stats = lazy(() => import('./pages/Stats'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotFound = lazy(() => import('./pages/NotFound'));

// 使用 Outlet context 传递搜索词
function LayoutRoute() {
  return <Layout />;
}
function GetQuery() {
  return useOutletContext<{ query: string }>();
}

function HomeRoute() {
  const { query } = GetQuery();
  return <Home query={query} />;
}

function ArticlesRoute() {
  const { query } = GetQuery();
  return <Articles query={query} />;
}

// 路由懒加载时的过场文案：跟随当前语言（在 LocaleProvider 之下）
function RouteLoading() {
  const t = useT();
  return <div className="route-loading">{t('common.loading')}</div>;
}

export default function App() {
  return (
    <LocaleProvider locale={LOCALE}>
      {/* 译文上下文要挂在 LocaleProvider 之下（它按当前语言决定读不读译文表）；
          中文线在它内部直接短路，一个请求都不发 */}
      <TranslationProvider>
      <ThemeProvider>
        <AuthProvider>
          <FooterProvider>
            <ProfileProvider>
              <AboutProvider>
                <GalleryProvider>
                  <ArticleProvider>
                    <CommentProvider>
                      <FriendLinkProvider>
                        <BrowserRouter basename={basenameFor(LOCALE)}>
                          <ErrorBoundary>
                            <Suspense fallback={<RouteLoading />}>
                              <Routes>
                                {/* ★ 2026-10-09「登录界面并入 N1 风格」★
                                    `/login` 原来挂在 LayoutRoute **之外**（自带一页五色渐变毛玻璃卡），
                                    于是它连报头报尾都没有、主题切换也不生效。用户点名要它统一风格，
                                    这里把它移进 Layout —— 与 /profile 同族，一起走 N1 外壳。 */}
                                <Route element={<LayoutRoute />}>
                                  <Route path="/" element={<HomeRoute />} />
                                  <Route path="/articles" element={<ArticlesRoute />} />
                                  <Route path="/gallery" element={<Gallery />} />
                                  <Route path="/novels" element={<Novels />} />
                                  {/* 小说阅读界面归书架族（2026-10-09「把小说界面直接绑定到小说书架界面」）：
                                      具体路由优先于 /novels，地址里带 ?ch=<章id> 直达该章。
                                      2026-10-09 第二轮：「阅读的时候把文字单独开一个界面」→
                                      /novels/:id/read 是**正文那一页**（书介页 /novels/:id 不再放正文），
                                      两条都写出来、具体的那条在前。 */}
                                  <Route path="/novels/:id/read" element={<NovelRead />} />
                                  <Route path="/novels/:id" element={<NovelDetail />} />
                                  {/* 2026-12-05「三层分工」：小说只有一条正门＝书架。
                                      /category/reading 是旧的第二条清单页（同一批书列两遍），
                                      静态段优先于 :category，旧链接不断、直接落到书架。
                                      服务端那层还有 vercel.json 的 301 兜底。 */}
                                  <Route path="/category/reading" element={<Navigate to="/novels" replace />} />
                                  <Route path="/category/:category" element={<SectionPage />} />
                                  <Route path="/article/:id" element={<ArticleDetail />} />
                                  <Route path="/write" element={<Write />} />
                                  {/* 静态段优先于 :id（v6 按具体度排序），
                                      所以 /write/translations 不会被 /write/:id 抢走 */}
                                  <Route path="/write/translations" element={<Translations />} />
                                  <Route path="/write/:id" element={<Write />} />
                                  <Route path="/about" element={<About />} />
                                  <Route path="/login" element={<LoginPage />} />
                                  <Route path="/profile" element={<ProfilePage />} />
                                  <Route path="/guestbook" element={<Guestbook />} />
                                  <Route path="/friends" element={<Friends />} />
                                  {/* 2026-12-05 访客统计报表（只有博主能看，函数里再校验一次） */}
                                  <Route path="/stats" element={<Stats />} />
                                  <Route path="*" element={<NotFound />} />
                                </Route>
                              </Routes>
                            </Suspense>
                          </ErrorBoundary>
                        </BrowserRouter>
                      </FriendLinkProvider>
                    </CommentProvider>
                  </ArticleProvider>
                </GalleryProvider>
              </AboutProvider>
            </ProfileProvider>
          </FooterProvider>
        </AuthProvider>
      </ThemeProvider>
      </TranslationProvider>
    </LocaleProvider>
  );
}
