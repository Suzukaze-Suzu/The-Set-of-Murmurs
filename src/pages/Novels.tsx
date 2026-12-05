import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { useTranslations } from '../context/TranslationContext';
import type { Article, NovelChapter } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { usePageTitle } from '../hooks/usePageTitle';
import { useT, useLocale, formatDate } from '../i18n';
import { novelStatusKey } from '../i18n/dict';
import { sbProxy } from '../lib/sbUrl';
import { formatCountLabel, sumChapterCounts, formatCount } from '../lib/wordCount';
import { novelHref, novelReadHref } from '../lib/novelPath';

/* ══════════════════════════════════════════════════════════════════════════════
   书架页（2026-12-05「三层分工」重排，用户点选「甲」）
   ──────────────────────────────────────────────────────────────────────────────
   用户原话：「我还是觉得小说书架的逻辑有点怪，什么叫同类型文章，什么叫小说和小说书架
   有两个页面，解释一下然后给我一个改进方案」→ 选项点名甲档。

   改前的病（实测）：本页把**每本书**整块渲染成「书讯＋目录＋整本评论」，末尾又用
   `sameCat`（＝分类 reading 的全部文章）把同样的书列一遍——书架成了「n 份书介页摞起来」，
   点书名跳到的书介页内容又是一样的。结构来源＝照抄样张 `design-mockups\g\n1-broadsheet\novel.html`，
   而样张是**一个单本书页**，底部那节「同分类文章」是书页的尾巴，不是书架的。

   现在本页只做**书目录（索引）**，一个用途一个页面：
     · 书架 本页            —— 每本书一张 `.book` 卡（复用首页「书籍更新」的多书小件）：
                               封面／状态签／章数·字数／已读%／更新日期／简介，
                               入口＝「继续阅读｜开始阅读」（一步到正文）、「目录 · 评论」、收藏。
     · 书介页 `/novels/<id>` —— 这本书的家：书讯＋目录＋阅读设置＋整本评论（结构未动）。
     · 阅读页 `/novels/<id>/read?ch=` —— 正文＋章目录＋设置＋本章评论（未动）。
   所以「目录块」「整本评论块」从本页撤掉（它们在书介页），「同分类文章」整节删除：
   它本意是捞「分类=小说但没分章、进不了书架」的文章，实现却把分过章的书也捞了。
   真有未分章的小说时，本页只在末尾出一条 `.gnote` 小字链到归档（当前数据 0 篇 → 不显示）。

   数据与逻辑一行没丢：判据 `category === 'reading'` 且**有章节**（与首页、书介页同一口径）、
   置顶排前、英文译文 `localize` 逐项回退、字数 `formatCountLabel`、
   收藏仍走 ArticleContext.toggleFavorite、进度键仍是 `novel-progress-<书id>`。
   本页不再拉全站评论表（`ensureComments` 已撤，评论按需在书介页/阅读页取）。
   回退＝`git checkout -- src/pages/Novels.tsx`。
   ══════════════════════════════════════════════════════════════════════════════ */

/* 一张书卡。单开一个组件是因为进度 hook 不能在 map 循环里调。
   进度口径与书介页、阅读页同一份 localStorage（键名一字不改）：
   读过哪一章 → 「继续阅读 · 章名」＋`?ch=`；没读过、或存的章已被删 → 「开始阅读」＋第 1 章。 */
function ShelfBookCard({
  article,
  chapters,
  onToggleFavorite,
}: {
  article: Article;
  chapters: NovelChapter[];
  onToggleFavorite: (id: string) => void;
}) {
  const t = useT();
  const { locale } = useLocale();
  const novel = article.novel;
  const [progress] = useLocalStorage<{ chapterId?: string }>('novel-progress-' + article.id, {});
  const savedIx = chapters.findIndex((ch) => ch.id === progress.chapterId);
  const hasSaved = savedIx >= 0;
  const resume = hasSaved ? chapters[savedIx] : undefined;
  const readPct = hasSaved && chapters.length ? Math.round(((savedIx + 1) / chapters.length) * 100) : 0;

  const body = chapters.map((ch) => ch.content || '').join('\n');
  const words =
    formatCountLabel(sumChapterCounts(chapters), body, locale, t) ||
    t('count.words', { n: formatCount(novel?.wordCount || 0) });

  return (
    <div className="book">
      <figure className="book-cover">
        {novel?.cover ? (
          <img src={sbProxy(novel.cover)} alt={t('common.coverAlt', { t: article.title })} loading="lazy" />
        ) : (
          <div className="cover-ph" aria-hidden="true">{article.title.slice(0, 1)}</div>
        )}
      </figure>
      <div className="book-txt">
        {/* 书名 → 书介页（目录/评论/设置都在那儿）。一步进正文靠下面那颗主按钮。 */}
        <h3>
          <Link to={novelHref(article.id)}>{article.title}</Link>
        </h3>
        <div className="book-meta">
          {novel?.status && <span className="badge">{t(novelStatusKey(novel.status))}</span>}
          <span>{t('count.chaptersWords', { n: chapters.length, m: words })}</span>
          {readPct > 0 && <span>{t('shelf.readPct', { p: readPct })}</span>}
          {/* 样张那行「更新于」用的是文章日期（章节没有自己的日期字段），与改前一致 */}
          <span>{t('shelf.updatedOn', { d: formatDate(article.date, locale) })}</span>
        </div>
        {novel?.synopsis && <p>{novel.synopsis}</p>}
        <div className="cta">
          {/* 主入口＝阅读界面（2026-10-09 第三轮「一步进正文」的口径，不变） */}
          <Link className="btn" to={novelReadHref(article.id, (resume ?? chapters[0])?.id)}>
            {resume ? t('shelf.continueReading', { title: resume.title }) : t('shelf.startReading')}
          </Link>
          {/* 书的家：目录＋整本评论＋阅读设置（改前这些整块摊在本页，现在点一下就到） */}
          <Link className="btn ghost" to={novelHref(article.id)}>{t('shelf.tocAndComments')}</Link>
          <button type="button" className="btn ghost" onClick={() => onToggleFavorite(article.id)}>
            {article.favorite ? t('cat.unsave') : t('cat.save')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Novels() {
  const t = useT();
  usePageTitle(t('shelf.title'));
  const { articles, toggleFavorite } = useArticles();
  const { localize } = useTranslations();

  /* 小说判据与全站同一口径：`category === 'reading'` 且**有章节**；置顶排前。
     （filter 已经返回新数组，不会碰到 articles 本身。） */
  const novels = useMemo(
    () =>
      articles
        .filter((a) => a.category === 'reading' && a.novel?.chapters?.length)
        .sort((a, b) => (a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1)),
    [articles]
  );

  const totalChapters = novels.reduce((s, a) => s + (a.novel?.chapters?.length || 0), 0);

  /* 「分类=小说但没分章」的文章进不了书架（不是小说）。改前那节「同分类文章」本意是给它们留口，
     却把有章节的书也捞了一遍。现在只数这类，有才出一条小注；一篇都没有就什么都不显示。 */
  const unchaptered = useMemo(
    () => articles.filter((a) => a.category === 'reading' && !a.novel?.chapters?.length),
    [articles]
  );

  return (
    <>
      {/* 页头：逐行照样张 novel.html 449-456（.pagehead/.pagehead-txt/.kicker/h1/.lede）。
          提要行＝真实书目统计（共 N 本 · M 章），与改前同一个键与口径。 */}
      <section className="pagehead">
        <div className="pagehead-txt">
          <div className="kicker">NOVELS · SHELF</div>
          <h1>{t('shelf.title')}</h1>
          <p className="lede">{t('count.booksChapters', { n: novels.length, m: totalChapters })}</p>
        </div>
      </section>

      {novels.length === 0 ? (
        /* 空书架：样张没有这一态，按用户口径给一句 N1 语汇的空白态（.prose 承载，文案走 shelf.empty） */
        <section className="sec">
          <div className="prose">
            <p>{t('shelf.empty')}</p>
          </div>
        </section>
      ) : (
        <section className="sec">
          {novels.map((raw) => {
            /* 英文页：书名/简介换成已审校的译文（未译的逐项回退中文） */
            const a = localize(raw).article;
            /* 先 slice() 再按 order 排：不原地 sort（novel.chapters 是 state 里的同一个数组） */
            const chapters = (a.novel?.chapters || []).slice().sort((x, y) => x.order - y.order);
            return (
              <ShelfBookCard
                key={a.id}
                article={a}
                chapters={chapters}
                onToggleFavorite={toggleFavorite}
              />
            );
          })}
        </section>
      )}

      {/* 未分章的小说（分类选了小说、还没分章 ⇒ 不是小说、进不了书架，也读不了目录）：
          只出一条小注把人送到归档页，不再新增一整节、不发明控件。当前数据 0 篇 → 不渲染。 */}
      {unchaptered.length > 0 && (
        <section className="sec">
          <p className="gnote">
            <Link to="/articles">{t('shelf.unchaptered', { n: unchaptered.length })}</Link>
          </p>
        </section>
      )}
    </>
  );
}
