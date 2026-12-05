// ============================================================================
// 呓语集 · 中英文案字典
// ----------------------------------------------------------------------------
// 设计：**一门语言一条目、两种语言并排**，键名共用。
//   · 中英不会各写一份字典导致键漂移；一条中文文案对应哪句英文，就在同一行。
//   · 英文的词数/复数变化用 { one, other } 形式，t() 按 {n} 自动选。
//     一句话里**两个数字都要变形**时用内联形式 `{m:chapter|chapters}`（2026-09-22 追加，
//     见 i18n/index.tsx 的 translate()）——{one,other} 只认 `n`，写不了「1 book · 2 chapters」。
//   · 内容全部来自 blog/docs/i18n-strings.md（Saber 2026-09-21 定稿），
//     改措辞请**先改词表再改这里**，两边保持一致。
//   · ⚠️ 中文栏是**线上现役文案的原文**，不改一个字（改了＝静默回归中文站）。
//     同一功能在不同位置中文用词不同时（顶栏「留言」/ 页脚「留言板」）必须各自一键。
//
// 拼写口径：**英式**（Favourites / Colour / Centre / -ise）——Saber 定的。
// 语气口径：软语气句按词表第七节逐行勾选的结果（未勾的 B 版已作废）。
// ============================================================================

import type { Category } from '../types';

export type Plural = { one: string; other: string };
export type Entry = string | Plural;

export type Dict = Record<string, { zh: Entry; en: Entry }>;

export const dict: Dict = {
  // ---- 品牌与站点级（词表 一） ----
  'brand.short': { zh: '呓语集', en: 'Murmurs' },
  'brand.full': { zh: '呓语集', en: 'The Set of Murmurs' },
  'brand.tagline': { zh: '未知的梦话与胡言乱语', en: 'Dreams half-known, words unaccounted for' },
  'brand.intro': {
    zh: '这里是呓语集，会记录一些不自知的情绪和严谨的呓语',
    en: 'This is The Set of Murmurs — a place for unfelt feelings and grave murmurs.',
  },
  'brand.description': {
    zh: '呓语集 - 记录动漫、随想、读后感与数学学习的个人博客',
    en: 'The Set of Murmurs — a personal blog on anime, essays, reading notes and mathematics.',
  },
  'brand.footerCaption': { zh: '未知的梦话与胡言乱语', en: 'Dreams half-known, words unaccounted for' },
  // 页面标题的分隔符：中文沿用原来的 ' - '（不改中文站行为），英文按词表用 ' · '
  'brand.titleSep': { zh: ' - ', en: ' · ' },
  /* 站长署名（2026-10-09 用户裁决：「选择 Suzu Suzukaze」）——
     英文站上的署名一律用拉丁名，中文站仍是资料里的昵称「凉风凉」。
     用在：N1 报眼那行（主编 凉风凉 → Author Suzu Suzukaze）、关于页大标题与头像 alt、
     留言板提要句里的人名、首页头像 alt。 */
  'brand.author': { zh: '凉风凉', en: 'Suzu Suzukaze' },

  // ---- 报头（B2，2026-10-08）----
  // 「期」＝公开文章总数、「版」＝当前页在导航里的序号，口径见 src/lib/masthead.ts。
  // 拉丁刊名「THE SET OF MURMURS」两站同一行，是版式元素（不是可翻译文案），写在组件里。
  'mast.issue': { zh: '第 {n} 期', en: 'No. {n}' },
  'mast.edition': { zh: '第 {n} 版', en: 'Ed. {n}' },

  // ---- 导航（词表 二） ----
  'nav.home': { zh: '首页', en: 'Home' },
  'nav.articles': { zh: '文章', en: 'Articles' },
  'nav.bookshelf': { zh: '书架', en: 'Bookshelf' },
  'nav.gallery': { zh: '图集', en: 'Gallery' },
  'nav.guestbook': { zh: '留言', en: 'Guestbook' },
  'nav.friends': { zh: '友链', en: 'Friends' },
  'nav.about': { zh: '关于', en: 'About' },
  'nav.categories': { zh: '分类', en: 'Categories' },
  'nav.browseCategories': { zh: '分类浏览', en: 'Categories' },
  'nav.search': { zh: '全文搜索', en: 'Search' },
  'nav.searchPlaceholder': { zh: '全文搜索文章…', en: 'Search posts…' },
  'nav.searchPlaceholderEsc': { zh: '全文搜索文章…（Esc 关闭）', en: 'Search posts… (Esc to close)' },
  'nav.clearSearch': { zh: '清除搜索词', en: 'Clear search' },
  'nav.openMenu': { zh: '打开菜单', en: 'Open menu' },
  'nav.closeMenu': { zh: '关闭菜单', en: 'Close menu' },
  'nav.menu': { zh: '菜单', en: 'Menu' },
  'nav.lightMode': { zh: '切换亮色', en: 'Light mode' },
  'nav.darkMode': { zh: '切换暗色', en: 'Dark mode' },
  'nav.switchTheme': { zh: '切换主题', en: 'Switch theme' },
  /* 2026-10-09：报头右上角那枚深浅切换按钮上写死的「浅」「深」，英文页不能是汉字。
     值刻意极短（按钮是 10px 字的小签，装不下 Light mode / Dark mode）。 */
  'nav.lightShort': { zh: '浅', en: 'Light' },
  'nav.darkShort': { zh: '深', en: 'Dark' },
  'nav.travellings': { zh: '开往-友链接力', en: 'Travellings' },
  'nav.travellingsTitle': { zh: '开往-友链接力', en: 'Travellings — a Chinese webring' },
  // 2026-10-09 报头右上角那枚小签用的短名（long 的那条「开往-友链接力」塞不进 10px 的小按钮）
  'nav.travellingsShort': { zh: '开往', en: 'Travellings' },
  'nav.signIn': { zh: '登录', en: 'Sign in' },
  'nav.signOut': { zh: '退出登录', en: 'Sign out' },
  'nav.account': { zh: '账号', en: 'Account' },
  'nav.author': { zh: '博主', en: 'Author' },
  'nav.myProfile': { zh: '个人主页', en: 'My profile' },
  'nav.write': { zh: '写作', en: 'Write' },
  'nav.footerLinks': { zh: '友链', en: 'Links' },
  // B3 报尾（2026-10-08）：报尾那一行右侧的「友链 · 开往」标签（N1 样张的 `.flabel`）。
  // 中文照 N1 写；英文沿用页脚既有的 Links 口径，不另造新词。
  'foot.travellingsLabel': { zh: '友链 · 开往', en: 'Links · Travellings' },
  // 页脚的「留言板」和顶栏的「留言」在中文里是两个词，英文都是 Guestbook。
  // 单独给一键，避免把中文站页脚原本的「留言板」改掉。
  'nav.footerGuestbook': { zh: '留言板', en: 'Guestbook' },

  // ---- 分类名与状态签（词表 三） ----
  'cat.anime': { zh: '读后感', en: 'Impressions' },
  'cat.essay': { zh: '随笔', en: 'Essays' },
  'cat.reading': { zh: '小说', en: 'Fiction' },
  'cat.math': { zh: '数学笔记', en: 'Math Notes' },
  'cat.study': { zh: '学习分享', en: 'Study Notes' },
  // ⚠️ 键名的后缀必须与**数据里的真实取值**一致（types/index.ts 的 NOVEL_STATUS_META：
  //    serializing / completed / paused），不能按中文语义自己起名——踩过：
  //    原来写成 cat.ongoing，结果中文书架页直接把 "cat.serializing" 这个键名漏在了界面上。
  'cat.serializing': { zh: '连载中', en: 'Ongoing' },
  'cat.completed': { zh: '已完结', en: 'Completed' },
  'cat.paused': { zh: '暂停更新', en: 'On hold' },
  'cat.pinned': { zh: '置顶', en: 'Pinned' },
  'cat.save': { zh: '收藏', en: 'Save' },
  'cat.unsave': { zh: '取消收藏', en: 'Unsave' },
  'cat.new': { zh: '最新', en: 'New' },
  'cat.bug': { zh: 'Bug 报错', en: 'Bug' },
  'cat.ui': { zh: '界面问题', en: 'UI issue' },
  'cat.feature': { zh: '功能建议', en: 'Feature request' },
  'cat.other': { zh: '其他', en: 'Other' },

  // ---- 首页（词表 四） ----
  'home.latestUpdates': { zh: '最新更新', en: 'Latest Updates' },
  'home.pinnedSaved': { zh: '置顶与收藏', en: 'Pinned & Saved' },
  'home.bookUpdates': { zh: '书籍更新', en: 'Book Updates' },
  'home.browseByCategory': { zh: '分类浏览', en: 'Browse by Category' },
  'home.more': { zh: '更多', en: 'More' },
  /* ★ 2026-10-08「N1 样张直接做前端」：报眼方框里那两个入口按钮的文案，照样张原话 */
  'home.startReading': { zh: '开始阅读', en: 'Start reading' },
  'home.aboutSite': { zh: '关于本站', en: 'About this site' },
  'home.allBooks': { zh: '全部书籍', en: 'All books' },
  'home.browseAll': { zh: '浏览全部', en: 'Browse all' },
  'home.startWriting': { zh: '开始写作', en: 'Start writing' },
  'home.searchResults': { zh: '搜索结果', en: 'Search results' },
  'home.seeAllArticles': { zh: '在全部文章里看', en: 'See all articles' },
  'home.newTag': { zh: '最新', en: 'New' },
  'home.titleSearch': { zh: '搜索：{q}', en: 'Search: {q}' },
  /* ★ B4/P2（2026-10-08）报纸版首页新增的四条小字（英文同键，缺键会露键名）：
       · leadFlag       ＝ 主板块那枚「本期头条」小签（照样张 N1 的 `.lead-flag`）
       · recentSubhead  ＝ 副板块两行小头「最近更新 / MORE RECENT」（照 N1 的 `.subhead`）
       · byline         ＝ 署名条「文 / 凉风凉　·　图 / 呓语集」（照 N1 的 `.stats::before`）
       · statsUnits     ＝ 版面统计条的四个单位（篇文章 / 个分类 / 本书 / 双站），
                          数字由页面现算后与单位拼接，故这里只放单位。 */
  'home.leadFlag': { zh: '本期头条', en: 'Lead Story' },
  // 首页头条正文按版面高度裁断后的出口（2026-10-09）
  'home.continueReading': { zh: '继续阅读', en: 'Continue reading' },
  'home.recentSubhead': { zh: '最近更新', en: 'More recent' },
  'home.byline': { zh: '文 / 凉风凉　·　图 / 呓语集', en: 'TEXT / SUZUKAZE　·　IMAGE / MURMURS' },
  'home.statsUnits': { zh: '篇文章|个分类|本书|双站', en: 'posts|categories|books|bilingual' },
  // 2026-12-05：版面统计条第五格「N 位访客」（用户把报尾那枚数字挪到这里）
  'home.statsVisitors': { zh: '位访客', en: 'visitors' },

  // ---- 搜索与列表（首页与「全部文章」共用，故不放在 home 下） ----
  'search.prefix': { zh: '搜索 “', en: '“' },
  'search.suffix': { zh: '”，共 {n} 篇', en: '” — {n} posts' },
  'search.suffixIng': { zh: '”，搜索中…', en: '” — searching…' },
  'search.searching': { zh: '搜索中…', en: 'Searching…' },
  'search.noMatch': { zh: '没有找到匹配的文章', en: 'No matching posts' },

  // ---- 数字与计数（多个页面共用） ----
  'count.posts': { zh: '{n} 篇', en: { one: '{n} post', other: '{n} posts' } },
  'count.chapters': { zh: '共 {n} 章', en: { one: '{n} chapter', other: '{n} chapters' } },
  'count.chaptersWords': { zh: '共 {n} 章 · {m}', en: '{n:chapter|chapters} · {m}' },
  'count.words': { zh: '{n} 字', en: { one: '{n} word', other: '{n} words' } },
  /* ★ 2026-09-22：「{m} 字」里的 {m} 改成由 lib/wordCount.ts 的 countLabel() 先算好
     （中文站＝`707 字`，所以输出与改动前逐字相同；英文站可能是 `707 words` /
     `6,765 characters` / `447 words · 6,765 characters` 三种，见那里的说明）。
     下面 count.chars 是英文站「中文正文按字数说」时的单位（character / characters）。 */
  'count.chars': { zh: '{n} 字', en: { one: '{n} character', other: '{n} characters' } },
  'count.booksChapters': { zh: '共 {n} 本 · {m} 章', en: '{n:book|books} · {m:chapter|chapters}' },
  /* 2026-10-09 个人主页档案表用：留言＋留言板的合计条数（中文沿用「N 条」这个站内既有口径） */
  'count.messages': { zh: '{n} 条', en: { one: '{n} message', other: '{n} messages' } },
  'count.loadingMore': { zh: '滚动加载更多…', en: 'Loading more…' },
  'count.allLoaded': { zh: '已加载全部 {n} 篇', en: 'All {n} posts loaded' },

  // ---- 文章列表 / 详情（词表 五） ----
  'article.all': { zh: '全部文章', en: 'All Articles' },
  'article.filterAll': { zh: '全部', en: 'All' },
  'article.read': { zh: '阅读', en: 'Read' },
  'article.backToTop': { zh: '回到顶部', en: 'Back to top' },
  'article.notFound': { zh: '文章不存在或被删除了', en: 'This post doesn’t exist, or has been deleted.' },
  'article.backHome': { zh: '返回首页', en: 'Back to Home' },
  'article.savedStar': { zh: '★ 已收藏', en: '★ Saved' },
  'article.saveStar': { zh: '☆ 收藏', en: '☆ Save' },
  'article.exportMd': { zh: '导出 .md', en: 'Export .md' },
  'article.contents': { zh: '📑 目录', en: '📑 Contents' },
  'article.attachments': { zh: '附件（{n}）', en: 'Attachments ({n})' },
  // 导出 .md 的表头（跟着当前语言走）
  'article.mdDate': { zh: '日期：', en: 'Date: ' },
  'article.mdCategory': { zh: '分类：', en: 'Category: ' },
  'article.mdTags': { zh: '标签：', en: 'Tags: ' },
  'article.backToAll': { zh: '‹ 全部文章', en: '‹ All Articles' },
  'article.noneInCategory': { zh: '这个分类还没有文章', en: 'No posts in this category yet.' },
  'article.writeOne': { zh: '去写一篇', en: 'Write one' },
  'article.pinnedTitle': { zh: '置顶', en: 'Pinned' },
  // P3 翻译工作台（2026-09-21）：英文页缺译时的两行提示。
  // 词表原话（docs/i18n-strings.md 第十节）：这篇没有英文时显示中文原文 + 一行
  // 「*This post is only available in Chinese for now.*」——英文栏原样照抄，只去掉 Markdown 斜体标记。
  'article.zhOnly': {
    zh: '这篇文章目前只有中文版。',
    en: 'This post is only available in Chinese for now.',
  },
  // 小说只有部分章节有英文时（逐章回退中文），说清楚是哪一种，别让人以为整本都译了
  'article.partialZh': {
    zh: '这本书只有部分章节有英文版，其余显示中文原文。',
    en: 'Some chapters of this book are not translated yet — they are shown in the original Chinese.',
  },

  // ---- 书架 / 阅读器（词表 六） ----
  'shelf.title': { zh: '小说书架', en: 'Bookshelf' },
  'shelf.summary': { zh: '共 {n} 本 · {m} 章', en: '{n:book|books} · {m:chapter|chapters}' },
  'shelf.empty': { zh: '书架还是空的，快去写作页连载第一篇小说吧', en: 'The shelf is empty for now.' },
  'shelf.byAuthor': { zh: '作者：{name}', en: 'by {name}' },
  'shelf.chaptersCount': { zh: '共 {n} 章', en: { one: '{n} chapter', other: '{n} chapters' } },
  'shelf.partOfChapters': { zh: '共 {n} 章', en: { one: '· {n} chapter', other: '· {n} chapters' } },
  'shelf.readPct': { zh: '· 已读 {p}%', en: '· {p}% read' },
  'shelf.startReading': { zh: '开始阅读', en: 'Start reading' },
  'shelf.continueReading': { zh: '继续阅读 · {title}', en: 'Continue · {title}' },
  'shelf.contents': { zh: '目录', en: 'Contents' },
  'shelf.chaptersTitle': { zh: '章节目录', en: 'Chapters' },
  'shelf.bookComments': { zh: '整本评论（{n}）', en: 'Book comments ({n})' },
  'shelf.chapterComments': { zh: '本章评论（{n}）', en: 'Chapter comments ({n})' },
  'shelf.prevChapter': { zh: '上一章', en: 'Previous' },
  'shelf.nextChapter': { zh: '下一章', en: 'Next' },
  'shelf.backToBook': { zh: '返回书籍', en: 'Back to book' },
  'shelf.settings': { zh: '设置', en: 'Settings' },
  'shelf.nightMode': { zh: '夜间模式', en: 'Night mode' },
  'shelf.on': { zh: '已开启', en: 'On' },
  // ★ D5②（2026-10-08 批次③）：中文原值是「开启」，off 态按钮上显示「开启」与语义相反（既有缺陷），
  //   改成「关闭」。英文 'Off' 本来就是对的，不动。
  'shelf.off': { zh: '关闭', en: 'Off' },
  'shelf.textSize': { zh: '字号', en: 'Text size' },
  'shelf.lineSpacing': { zh: '行距', en: 'Line spacing' },
  'shelf.loose': { zh: '宽松', en: 'Loose' },
  'shelf.tight': { zh: '紧凑', en: 'Tight' },
  'shelf.normal': { zh: '适中', en: 'Normal' },
  'shelf.sizeS': { zh: '小', en: 'S' },
  'shelf.sizeM': { zh: '中', en: 'M' },
  'shelf.sizeL': { zh: '大', en: 'L' },
  'shelf.sizeXL': { zh: '特大', en: 'XL' },
  'shelf.wordsOnly': { zh: '{n} 字', en: { one: '{n} word', other: '{n} words' } },
  /* 书架书讯那行「更新于 2026-08-10」（原来前缀写死中文） */
  'shelf.updatedOn': { zh: '更新于 {d}', en: 'Updated {d}' },
  /* 2026-12-05「三层分工」：书架卡上那颗去「书的家」的按钮（目录＋整本评论＋设置都在书介页）。
     原来书页底那栏「同分类文章」/`IN 「小说」` 已撤（它把书架上的书又列了一遍）。 */
  'shelf.tocAndComments': { zh: '目录 · 评论', en: 'Contents · Comments' },
  /* 书架末尾的兜底小注：分类=小说但没分章的文章不是小说、进不了书架，只有这条小字送人去归档 */
  'shelf.unchaptered': {
    zh: '另有 {n} 篇未分章的小说，收在归档里 ›',
    en: { one: '{n} un-chaptered piece is in the archive ›', other: '{n} un-chaptered pieces are in the archive ›' },
  },
  /* 列表条目里小说那颗入口的最短标签（正文入口，不带章名，免得撑坏三栏 `.meta`） */
  'shelf.resume': { zh: '继续阅读', en: 'Continue' },

  // ---- 图集（词表 七） ----
  'gallery.title': { zh: '图集', en: 'Gallery' },
  'gallery.heading': { zh: '我喜欢的图片', en: 'Pictures I Like' },
  'gallery.desc': {
    zh: '直接把图片拖进来即可添加，也可以点击选择文件。',
    en: 'Drop or select a file to add an image.',
  },
  'gallery.dropHint': { zh: '拖拽图片到这里，或点击选择文件', en: 'Drag or choose a file' },
  'gallery.releaseToAdd': { zh: '松开即可添加！', en: 'Release to add' },
  'gallery.captionPlaceholder': { zh: '给这张图命名（可选）', en: 'Caption (optional)' },
  'gallery.addImage': { zh: '添加图片', en: 'Add image' },
  'gallery.uploading': { zh: '正在上传…', en: 'Uploading…' },
  'gallery.empty': { zh: '还没有收藏任何图片，快添加一张吧。', en: 'No images yet.' },
  'gallery.unnamed': { zh: '未命名图片', en: 'Untitled' },
  'gallery.imageAlt': { zh: '图片', en: 'Image' },
  'gallery.preview': { zh: '预览', en: 'Preview' },
  'gallery.remove': { zh: '移除', en: 'Remove' },
  'gallery.removeTitle': { zh: '移除这张图片', en: 'Remove this image' },
  'gallery.wrongType': { zh: '请拖入图片文件（jpg/png/gif 等）', en: 'Please drop an image file (jpg/png/gif …)' },
  'gallery.pickOne': { zh: '请选择或拖入一张图片', en: 'Choose or drop an image' },
  // N1 图集页（2026-10-09 重设计 · B 档）：滚到底自动加载的状态行、翻页灯箱、页底四色小色卡。
  // 分类签整排删掉后，旧的 gallery.filterAll（"全部 {n}"）与 gallery.zoomHint 已无引用，一并撤掉。
  'gallery.loadedMore': {
    zh: '已显示 {n} 张　·　继续往下滚自动加载（每批 24 张）',
    en: 'Showing {n} · more loads as you scroll (24 per batch)',
  },
  'gallery.allLoaded': { zh: '到底了　·　共 {n} 张', en: 'That’s all · {n} images' },
  'gallery.prev': { zh: '← 上一张', en: '← Prev' },
  'gallery.next': { zh: '下一张 →', en: 'Next →' },
  'gallery.closeEsc': { zh: '关闭（Esc）', en: 'Close (Esc)' },
  'gallery.paletteLabel': { zh: '本站四色', en: 'SITE PALETTE' },

  // ---- 友链（词表 七 / 八） ----
  'friends.title': { zh: '友链', en: 'Friends' },
  'friends.heading': { zh: '友情链接', en: 'Friends & Links' },
  'friends.desc': {
    zh: '记录与我互相关注、相互链接的小伙伴们，欢迎交换友链～',
    en: 'Sites I follow and trade links with. Link exchanges welcome.',
  },
  'friends.none': { zh: '还没有友链，等你来添加～', en: 'No links here yet.' },
  // 2026-10-11 迁 N1 时新开的键：`.sec-head` 的 h2（页头 h1 用的是 friends.heading）
  'friends.listTitle': { zh: '全部友链', en: 'All links' },
  'friends.loading': { zh: '正在加载友链…', en: 'Loading links…' },
  'friends.removeConfirm': { zh: '确定要删除这个友链吗？', en: 'Remove this link?' },
  'friends.add': { zh: '＋ 添加友链', en: '＋ Add link' },
  'friends.edit': { zh: '编辑友链', en: 'Edit link' },
  'friends.siteName': { zh: '站点名称 *', en: 'Site name *' },
  'friends.siteUrl': { zh: '网址 *', en: 'URL *' },
  'friends.siteDesc': { zh: '一句话描述（可选）', en: 'One-line description (optional)' },
  'friends.siteDescPlaceholder': { zh: '用一句话介绍这个站点', en: 'Describe this site in one line' },
  'friends.icon': { zh: '图标（可选）· 拖入本地图片上传，或点击选择', en: 'Icon (optional) · drop an image or click to choose' },
  'friends.iconDrop': { zh: '＋ 拖入本地图片上传，或点击选择', en: '＋ Drop an image or click to choose' },
  'friends.iconUploading': { zh: '正在上传图标…', en: 'Uploading icon…' },
  'friends.iconUrl': { zh: '图标图片地址（可选，不想上传时可直接填写）', en: 'Icon image URL (optional — fill in instead of uploading)' },
  'friends.iconPreview': { zh: '图标预览', en: 'Icon preview' },
  'friends.save': { zh: '保存', en: 'Save' },
  'friends.saving': { zh: '保存中…', en: 'Saving…' },
  'friends.cancel': { zh: '取消', en: 'Cancel' },
  'friends.editBtn': { zh: '编辑', en: 'Edit' },
  'friends.deleteBtn': { zh: '删除', en: 'Delete' },
  'friends.added': { zh: '友链已添加', en: 'Link added' },
  'friends.updated': { zh: '友链已更新', en: 'Link updated' },
  'friends.deleted': { zh: '友链已删除', en: 'Link removed' },
  'friends.saveFail': { zh: '操作失败，请重试', en: 'Something went wrong — please try again' },
  'friends.needNameUrl': { zh: '请填写站点名称和网址', en: 'Please fill in the site name and URL' },
  'friends.iconFail': { zh: '图标上传失败：', en: 'Icon upload failed: ' },
  'friends.iconErr': { zh: '图标上传异常：', en: 'Icon upload error: ' },

  // ---- 友链页「本站信息 / 添加本站 / 注意」三块（2026-11-29）----
  // 用户三次返工后点单的定稿＝**丙·说明体（去客服腔的冷静版）**（原话「还是这个吧」），
  // 随后确认要看英文逐句（「英语呢」）。口径：短句、判断句收尾、不推销；
  // 英文用站点既有的英式拼写与 brand.full / brand.tagline 原值，**英文站零汉字**。
  // 排版上 `——` 不进正文（改成「粗体标签 ＋ 字号空隙」，字义一字不差）。
  'friends.infoTitle': { zh: '本站', en: 'This site' },
  'friends.infoNote': { zh: '以下字段供友链页直接引用。', en: 'Fields below may be quoted directly.' },
  'friends.infoName': { zh: '站名', en: 'Name' },
  'friends.infoDesc': { zh: '简介', en: 'Description' },
  'friends.infoUrl': { zh: '链接', en: 'URL' },
  'friends.infoMark': { zh: '站徽', en: 'Mark' },
  'friends.infoRss': { zh: 'RSS', en: 'RSS' },
  'friends.copy': { zh: '复制', en: 'Copy' },
  'friends.copyAll': { zh: '全部复制', en: 'Copy all' },
  'friends.copied': { zh: '已复制', en: 'Copied' },
  'friends.copyFail': { zh: '长按选择后复制', en: 'Long-press to copy' },
  'friends.applyTitle': { zh: '添加本站', en: 'Add this site' },
  'friends.applyAddLabel': { zh: '添加', en: 'Add' },
  'friends.applyAddText': {
    zh: '将本站加入贵站友链，字段取自左侧。',
    en: 'Add this site to your link page; the fields are on the left.',
  },
  'friends.applySendLabel': { zh: '申请', en: 'Apply' },
  'friends.applySendText': {
    zh: '留言板或 imaneko@163.com，附六项：站名、简介、链接、站徽、首页截图、RSS。',
    en: 'Leave a note on the guestbook, or write to imaneko@163.com, with six items: name, description, URL, mark, homepage screenshot, feed.',
  },
  'friends.applyListLabel': { zh: '收录', en: 'Listing' },
  'friends.applyListText': { zh: '核对后加入本页。', en: 'Checked, then added here.' },
  'friends.writeMail': { zh: '写信', en: 'Write' },
  // 申请模板（整块复制用）：一行一字段，冒号全半角按中英各用各的习惯
  'friends.tplTitle': { zh: '申请模板', en: 'Template' },
  'friends.tplName': { zh: '站名：', en: 'Name:' },
  'friends.tplDesc': { zh: '简介：', en: 'Description:' },
  'friends.tplUrl': { zh: '链接：', en: 'URL:' },
  'friends.tplMark': { zh: '站徽：', en: 'Mark:' },
  'friends.tplShot': { zh: '首页截图：', en: 'Homepage screenshot:' },
  'friends.tplRss': { zh: 'RSS：', en: 'Feed:' },
  'friends.notesTitle': { zh: '注意', en: 'Notes' },
  'friends.noteMutualLabel': { zh: '互惠', en: 'Mutual' },
  'friends.noteMutual': { zh: '需先在贵站可见本站。', en: 'This site has to be on yours first.' },
  'friends.noteUpkeepLabel': { zh: '维护', en: 'Upkeep' },
  'friends.noteUpkeep': { zh: '三个月无法访问移除。', en: 'Removed if unreachable for three months.' },
  'friends.noteContentLabel': { zh: '内容', en: 'Content' },
  'friends.noteContent': { zh: '不含违法与色情内容。', en: 'Nothing unlawful or explicit.' },
  'friends.noteStandardLabel': { zh: '门槛', en: 'Standard' },
  'friends.noteStandard': { zh: 'HTTPS、原创为主、持续更新。', en: 'HTTPS, original work, updated regularly.' },

  // ---- 留言板 / 评论（词表 八） ----
  'comment.guestbookTitle': { zh: '留言板', en: 'Guestbook' },
  // 留言板欢迎语被一个 <a>昵称</a> 切开，所以拆成前后两截
  'comment.gbPrefix': {
    zh: '欢迎在留言板上留下你的足迹～无论是想说的话、推荐的作品，还是给',
    en: 'Leave a note here — anything you’d like to say, a work you’d recommend, or a quiet word for ',
  },
  'comment.gbSuffix': { zh: '的悄悄话，都可以写在这里。', en: '.' },
  'comment.tabGuestbook': { zh: '留言区', en: 'Messages' },
  'comment.tabBug': { zh: 'Bug 反馈', en: 'Bug reports' },
  'comment.title': { zh: '留言（{n}）', en: 'Comments ({n})' },
  // 报纸版：文章详情页把评论区做成「读者来信」栏（栏题），下面那行仍是原来的「留言（N）」
  'comment.deskTitle': { zh: '读者来信', en: 'Letters' },
  'comment.reply': { zh: '回复', en: 'Reply' },
  'comment.cancelReply': { zh: '取消回复', en: 'Cancel reply' },
  'comment.replyingTo': { zh: '回复 @{name} · ', en: 'Replying to @{name} · ' },
  'comment.delete': { zh: '删除', en: 'Delete' },
  'comment.deleteConfirm': { zh: '确定删除这条留言吗？', en: 'Delete this comment?' },
  'comment.post': { zh: '发表', en: 'Post' },
  'comment.posted': { zh: '已发表', en: 'Posted' },
  'comment.replies': { zh: '+ {n} 条回复', en: { one: '{n} reply', other: '{n} replies' } },
  'comment.hideReplies': { zh: '收起折叠回复', en: 'Hide replies' },
  'comment.viewProfile': { zh: '查看个人主页', en: 'View profile' },
  'comment.avatar': { zh: '头像', en: 'Avatar' },
  // 没头像时顶上的占位字：中文用「访」（访客），英文用名字首字母兜底 A
  'comment.avatarFallback': { zh: '访', en: 'A' },
  'comment.signInTip': { zh: '登录后才能留言或评论哦～', en: 'Sign in to leave a comment.' },
  'comment.saySomething': { zh: '说说你的想法吧…', en: 'Say something please…' },
  'comment.empty': { zh: '还没有留言，来抢沙发吧～', en: 'No comments yet — be the first.' },
  // 2026-11-06「留言板页面空着」：**没取回来 ≠ 没人留言**。老口径取数失败静默，
  // 页面把空数组当成「真的没有留言」显示，用户看到的是一句否认事实的空态文案。
  'comment.loadFailed': {
    zh: '留言没有取回来（网络或数据库暂时连不上）。稍后再试一次，或刷新页面。',
    en: 'Could not load messages (network or database is unreachable). Try again, or refresh the page.',
  },
  'comment.retry': { zh: '再试一次', en: 'Try again' },
  'comment.anonymous': { zh: '匿名路人', en: 'Anonymous' },
  // N1 留言页（样张 guestbook.html）：版头右侧那枚计数、样张表单里那两个框
  'comment.count': { zh: '{n} 条留言', en: { one: '{n} message', other: '{n} messages' } },
  'comment.nickname': { zh: '昵称', en: 'Nickname' },
  'comment.emailPlaceholder': { zh: '邮箱（不会公开）', en: 'Email (not published)' },
  // 2026-10-09 用户原话「让留言支持markdown」并去掉后半句：留言**不再需要审核**
  // （其实也没有审核这一环），这行小注只留「支持 Markdown」。
  'comment.markdownNote': { zh: '支持 Markdown。', en: 'Markdown supported.' },
  // 回复别人的留言时，名字后面那枚「回 @谁」小签
  'comment.replyToTag': { zh: '回 @{name}', en: 'to @{name}' },
  // 2026-10-09「留言板发表不了了」：发表**失败**要看得见（老口径是静默假成功）
  'comment.posting': { zh: '发表中…', en: 'Posting…' },
  'comment.postFailNet': { zh: '网络没连上数据库', en: 'Could not reach the database' },
  'comment.postFailDenied': { zh: '数据库没有接受这次写入（登录状态可能过期了，重新登录再试）', en: 'The database refused this write (your session may have expired — sign in again)' },
  'comment.postFailOther': { zh: '数据库拒绝了这次写入', en: 'The database refused this write' },
  'comment.postFailed': { zh: '发表失败：{reason}。内容已保留，可以再点一次发表。', en: 'Post failed: {reason}. Your text is kept — try again.' },
  'comment.postFailDetail': { zh: '技术原因：{msg}', en: 'Technical detail: {msg}' },
  'comment.postFailedPlain': { zh: '发表失败，内容已保留，可以再点一次发表。', en: 'Post failed — your text is kept, please try again.' },

  // ---- Bug 反馈 ----
  'bug.heading': { zh: 'Bug 反馈 / 报错', en: 'Bug reports' },
  'bug.desc': {
    zh: '遇到问题？把 bug、界面异常或功能建议填在这里反馈给我。',
    en: 'Found a problem? Report bugs, UI glitches or feature ideas here.',
  },
  'bug.needLogin': { zh: '登录后才能提交反馈哦～', en: 'Sign in to send a report.' },
  'bug.placeholder': { zh: '请描述你遇到的问题或报错…', en: 'Describe the problem or error…' },
  'bug.submit': { zh: '提交反馈', en: 'Send report' },
  'bug.submitted': { zh: '已提交，谢谢反馈！', en: 'Thanks — report received.' },
  'bug.needContent': { zh: '请填写问题描述', en: 'Please describe the problem.' },
  'bug.empty': { zh: '还没有反馈，一切安好～', en: 'No reports yet — all quiet.' },
  'bug.anonymous': { zh: '匿名用户', en: 'Anonymous' },
  // 反馈状态存在数据库里时是中文（'待处理' / '已处理'），显示时按语言映射
  'bug.statusOpen': { zh: '待处理', en: 'Open' },
  'bug.statusDone': { zh: '已处理', en: 'Done' },
  'bug.markDone': { zh: '标记已处理', en: 'Mark as done' },
  'bug.markOpen': { zh: '恢复待处理', en: 'Reopen' },
  'bug.submitFailed': { zh: '提交失败：', en: 'Submit failed: ' },
  'bug.statusFailed': { zh: '状态更新失败：', en: 'Status update failed: ' },

  // ---- 关于页（公开部分） ----
  'about.title': { zh: '关于', en: 'About' },
  'about.heading': { zh: '关于本站', en: 'About' },
  'about.introTitle': { zh: '本站简介', en: 'About this site' },
  'about.loading': { zh: '正在加载简介…', en: 'Loading…' },
  'about.history': { zh: '历史版本({n})', en: 'History ({n})' },
  // P3：英文页还没写过英文版关于页时的提示（正文显示中文原文）
  'about.zhOnly': {
    zh: '本站简介目前只有中文版。',
    en: 'This page is only available in Chinese for now.',
  },
  'about.themeInspiration': { zh: '主题灵感', en: 'Theme Inspiration' },
  /* ★ N1 样张直接做前端（2026-10-08）：关于页报眼那三条统计与四色块的**短色名**。
     原来只有 `about.skyBlue` 那套长版（「天空蓝 · 开衫」），样张上只有颜色名，故另立短键。 */
  'about.statSince': { zh: '建站', en: 'Founded' },
  'about.statPosts': { zh: '篇文章', en: 'posts' },
  'about.statBilingual': { zh: '双站', en: 'bilingual' },
  /* 统计条第三格的**值**（原来写死 `中 / EN`，英文页会露汉字）。 */
  'about.statBilingualVal': { zh: '中 / EN', en: 'ZH / EN' },
  /* 关于页「站点信息」那一块（样张 .facts，写死的站点介绍）。
     中文栏＝样张/线上原文一字不改；英文栏是 2026-10-09 新写的（等价改写，不改事实）。 */
  'about.factsTitle': { zh: '站点信息', en: 'Site info' },
  'about.factFounded': { zh: '建站', en: 'Founded' },
  'about.factFoundedVal': { zh: '2026 年 8 月', en: 'August 2026' },
  'about.factStack': { zh: '技术', en: 'Stack' },
  'about.factWriting': { zh: '写作', en: 'Writing' },
  'about.factWritingVal': { zh: 'Markdown 与 LaTeX', en: 'Markdown & LaTeX' },
  'about.factLang': { zh: '语言', en: 'Languages' },
  'about.factLangVal': { zh: '中文 / English 双站', en: 'Chinese & English' },
  'about.factContact': { zh: '联系', en: 'Contact' },
  'about.factContactVal': { zh: '通过留言板，或站内任意一篇文章', en: 'Through the guestbook, or any post on the site' },
  'about.swatchSky': { zh: '天空蓝', en: 'Sky blue' },
  'about.swatchHoney': { zh: '蜜金', en: 'Honey gold' },
  'about.swatchCoral': { zh: '珊瑚粉', en: 'Coral pink' },
  'about.swatchAqua': { zh: '青蓝', en: 'Teal' },
  'about.skyBlue': { zh: '天空蓝 · 开衫', en: 'Sky blue · cardigan' },
  'about.honeyGold': { zh: '蜜金 · 长发', en: 'Honey gold · hair' },
  'about.coralPink': { zh: '珊瑚粉 · 长发', en: 'Coral pink · hair' },
  'about.aqua': { zh: '青蓝 · 眼睛', en: 'Clear aqua · eyes' },
  // 简介卡的「编辑」入口按钮：**跟着页面语言走**。
  // 2026-09-21 修正：原先是硬编码中文「编辑英文简介」，在 /en/about 上和英文的「History (7)」
  // 并排出现，用户当场问「编辑英文简介真的对吗」。按钮在页面正文区 → 归公开呈现，跟着页面语言；
  // 点开之后的编辑器内部（编辑/预览/保存并生成新版本）仍是中文，那是博主后台。
  'about.editIntro': { zh: '编辑简介', en: 'Edit the English intro' },
  'about.editProfile': { zh: '编辑个人资料', en: 'Edit profile' },
  'about.profileManage': { zh: '个人资料管理', en: 'Profile' },

  // ---- 通用状态（词表 八） ----
  'common.loading': { zh: '加载中…', en: 'Loading…' },
  'common.refresh': { zh: '刷新页面', en: 'Refresh' },
  'common.delete': { zh: '删除', en: 'Delete' },
  'common.reply': { zh: '回复', en: 'Reply' },
  'common.close': { zh: '关闭', en: 'Close' },
  'common.post': { zh: '发表', en: 'Post' },
  'common.posted': { zh: '已发表', en: 'Posted' },
  'common.anonymous': { zh: '匿名', en: 'Anonymous' },
  'common.avatar': { zh: '头像', en: 'Avatar' },
  'common.uploading': { zh: '正在上传…', en: 'Uploading…' },
  /* 书籍封面图的 alt 后缀（首页与书架页各一处，原来写死「封面」） */
  'common.coverAlt': { zh: '{t} 封面', en: '{t} cover' },
  'common.notAllowed': { zh: '无权限', en: 'Not allowed' },
  'common.chooseImageFile': { zh: '请选择图片文件', en: 'Choose an image file' },
  'common.uploadFailed': { zh: '上传失败：', en: 'Upload failed: ' },
  'common.saveFailed': { zh: '保存失败：', en: 'Save failed: ' },
  'common.somethingWentWrong': { zh: '页面出了点问题', en: 'Something went wrong' },
  'common.temporaryTryRefresh': {
    zh: '可能是临时错误，刷新一下试试。',
    en: 'This may be temporary — try refreshing.',
  },

  // ---- 语气句（词表 七，逐行定稿） ----
  'tone.signInToComment': { zh: '登录后才能留言或评论哦～', en: 'Sign in to leave a comment.' },
  'tone.noComments': { zh: '还没有留言，来抢沙发吧～', en: 'No comments yet — be the first.' },
  'tone.saySomething': { zh: '说说你的想法吧…', en: 'Say something please…' },
  'tone.bugFeedbackDesc': {
    zh: '遇到问题？把 bug、界面异常或功能建议填在这里反馈给我。',
    en: 'Found a problem? Report bugs, UI glitches or feature ideas here.',
  },
  'tone.reportReceived': { zh: '已提交，谢谢反馈！', en: 'Thanks — report received.' },
  'tone.removeLinkConfirm': { zh: '确定要删除这个友链吗？', en: 'Remove this link?' },
  'tone.noLinks': { zh: '还没有友链，等你来添加～', en: 'No links here yet.' },
  'tone.noImages': { zh: '还没有收藏任何图片，快添加一张吧。', en: 'No images yet.' },
  'tone.captionOptional': { zh: '给这张图命名（可选）', en: 'Caption (optional)' },
  'tone.dropOrChoose': { zh: '拖拽图片到这里，或点击选择文件', en: 'Drag or choose a file' },
  'tone.releaseToAdd': { zh: '松开即可添加！', en: 'Release to add' },

  // ---- 登录 / 注册页（英文版新增，词表 十三；原属「不翻的」清单，2026-09-21 用户点名后开翻） ----
  // 这一页是**访客能碰到的**（顶栏 Sign in、评论「Sign in to leave a comment」都指向它），
  // 所以按词表九的口径「公开呈现部分要翻」处理；中文栏仍是一字未改的线上原文。
  'login.pageTitle': { zh: '登录', en: 'Sign in' },
  /* 2026-10-09：登录页并进 N1 后，页头那颗大标题不能用 cardSignIn（＝「呓语集」，
     与报头刊名重复），所以补这一对**页头专用**的标题词。 */
  'login.headSignIn': { zh: '登录', en: 'Sign in' },
  'login.headSignUp': { zh: '注册', en: 'Create account' },
  'login.cardSignIn': { zh: '呓语集', en: 'The Set of Murmurs' },
  'login.cardSignUp': { zh: '加入呓语集', en: 'Join The Set of Murmurs' },
  'login.subSignIn': { zh: '登录你的账号，继续书写呓语', en: 'Sign in to your account and keep writing.' },
  'login.subSignUp': { zh: '创建一个新账号', en: 'Create a new account.' },
  'login.back': { zh: '返回', en: 'Back' },
  'login.email': { zh: '邮箱', en: 'Email' },
  'login.password': { zh: '密码（至少8位，含字母和数字）', en: 'Password (8+ characters, letters and numbers)' },
  'login.confirmPassword': { zh: '确认密码', en: 'Confirm password' },
  'login.showPassword': { zh: '显示密码', en: 'Show password' },
  'login.hidePassword': { zh: '隐藏密码', en: 'Hide password' },
  'login.togglePassword': { zh: '显示/隐藏密码', en: 'Show or hide password' },
  'login.remember': { zh: '记住登录（保持登录，下次免输入）', en: 'Remember me (stay signed in on this device)' },
  'login.captchaAnswer': { zh: '填答案', en: 'Answer' },
  'login.submitting': { zh: '提交中…', en: 'Submitting…' },
  'login.signIn': { zh: '登 录', en: 'Sign in' },
  'login.signUp': { zh: '注 册', en: 'Sign up' },
  'login.noAccount': { zh: '没有账号？', en: 'No account yet? ' },
  'login.haveAccount': { zh: '已有账号？', en: 'Already have an account? ' },
  'login.goSignUp': { zh: '去注册', en: 'Sign up' },
  'login.goSignIn': { zh: '去登录', en: 'Sign in' },
  'login.errPasswordRule': { zh: '密码需至少8位，且同时包含字母和数字', en: 'Password must be at least 8 characters and include both letters and numbers.' },
  'login.errPasswordMismatch': { zh: '两次输入的密码不一致', en: 'The two passwords do not match.' },
  'login.errCaptcha': { zh: '验证码不正确，请重新输入', en: 'Incorrect answer — please try again.' },
  'login.verifySent': { zh: '注册成功！我们已向你的邮箱发送验证链接，请点击验证后再登录。', en: 'You’re registered! We’ve sent a verification link to your email — click it, then sign in.' },
  /* 2026-10-09「可读性」：表单格子左上方那行**标签**（用户拍板 A）。
     中文栏是标签的原文；`login.password` / `login.captchaAnswer` 仍是格子里的
     示例与提示（信息量比标签大，所以留着）。 */
  'login.lblEmail': { zh: '邮箱', en: 'Email' },
  'login.lblPassword': { zh: '密码', en: 'Password' },
  'login.lblConfirm': { zh: '确认密码', en: 'Confirm password' },
  'login.lblCaptcha': { zh: '人机验证', en: 'Verification' },

  // ---- GitHub 登录（2026-11-22，用户原话「我希望登录能用github」） ----
  // 失败原因由数据库函数抛 `gh_xxx` 短码，这里翻成人话（映射见 pages/LoginPage.tsx）。
  'login.ghSignIn': { zh: '用 GitHub 登录', en: 'Continue with GitHub' },
  'login.ghNote': { zh: '首次使用会自动创建账号，昵称取 GitHub 用户名；头像留空，可在「我的主页」里再换。', en: 'First time here? An account is created from your GitHub profile — you can change the nickname and avatar later.' },
  'login.ghOr': { zh: '或', en: 'or' },
  'login.ghVerifying': { zh: '正在验证 GitHub 账号…', en: 'Verifying your GitHub account…' },
  'login.ghErrDenied': { zh: '你取消了 GitHub 授权。', en: 'GitHub authorization was cancelled.' },
  'login.ghErrState': { zh: '登录校验失败（state 不匹配），请重新点一次 GitHub 登录。', en: 'The sign-in check failed — please start again with GitHub.' },
  'login.ghErrNotConfigured': { zh: 'GitHub 登录还没有配置好（缺 Client ID/Secret）。', en: 'GitHub sign-in is not configured yet.' },
  'login.ghErrExchange': { zh: 'GitHub 授权已失效或无法验证，请重新登录一次。', en: 'That GitHub authorization could not be verified — please try again.' },
  'login.ghErrNetwork': { zh: '网络没连上 GitHub，请检查网络后再试。', en: 'Could not reach GitHub — check your connection and try again.' },
  'login.ghErrGeneric': { zh: 'GitHub 登录失败：', en: 'GitHub sign-in failed: ' },

  // ---- 个人主页（英文版新增，词表 十三） ----
  // 一半是公开的（评论头像点进来看到的「他/她的主页」），一半是博主自己的资料编辑；
  // 按词表九「公开呈现部分要翻」的口径，这页整体翻——页面不该半中半英。
  'profile.pageTitleSelf': { zh: '我的主页', en: 'My profile' },
  'profile.pageTitleGuest': { zh: '访客主页', en: 'Profile' },
  'profile.headingSelf': { zh: '我的主页', en: 'My profile' },
  'profile.headingGuest': { zh: 'TA 的主页', en: 'Profile' },
  'profile.loading': { zh: '正在加载 TA 的主页…', en: 'Loading profile…' },
  'profile.unnamed': { zh: '未命名用户', en: 'Unnamed user' },
  'profile.noSignature': { zh: '这个人很懒，还没有签名', en: 'This person is a bit lazy — no signature yet.' },
  'profile.noIntro': { zh: '还没有填写介绍…', en: 'No introduction written yet…' },
  'profile.avatar': { zh: '头像', en: 'Avatar' },
  'profile.editBtn': { zh: '编辑资料', en: 'Edit profile' },
  'profile.cancel': { zh: '取消', en: 'Cancel' },
  'profile.backHome': { zh: '返回首页', en: 'Back to Home' },
  'profile.editHeading': { zh: '编辑个人主页', en: 'Edit profile' },
  'profile.nickname': { zh: '昵称', en: 'Nickname' },
  'profile.signature': { zh: '个性签名', en: 'Signature' },
  'profile.introLabel': { zh: '个人介绍', en: 'Introduction' },
  'profile.save': { zh: '保存', en: 'Save' },
  /* 2026-10-09「可读性」：编辑表单的三行标签 ＋ 档案表（`.facts`）的栏名。
     档案表按「拿得到数据才显示一行」生成：加入＝本人会话的 `user.created_at`（访客态没有这一行）、
     文章＝全站总数（`articles` 表没有作者列，只有博主主页出这一行）、留言＝comments＋guestbook 计数。 */
  'profile.lblNickname': { zh: '昵称', en: 'Nickname' },
  'profile.lblSignature': { zh: '个性签名', en: 'Signature' },
  'profile.lblIntro': { zh: '个人介绍', en: 'Introduction' },
  'profile.secArchive': { zh: '档案', en: 'Archive' },
  'profile.factName': { zh: '昵称', en: 'Name' },
  'profile.factRole': { zh: '身份', en: 'Role' },
  'profile.roleAdmin': { zh: '博主', en: 'Author' },
  'profile.roleUser': { zh: '读者', en: 'Reader' },
  'profile.factJoined': { zh: '加入', en: 'Joined' },
  'profile.factPosts': { zh: '文章', en: 'Posts' },
  'profile.factComments': { zh: '留言', en: 'Messages' },
  'profile.needSignIn': { zh: '还没有登录，这里看不到你的主页。', en: 'You are not signed in, so there is nothing to show here yet.' },
  'profile.goSignIn': { zh: '去登录', en: 'Sign in' },

  // ---- 头像裁剪弹窗（英文版新增，词表 十三；入口在个人主页的资料编辑里） ----
  'crop.title': { zh: '调整头像', en: 'Adjust avatar' },
  'crop.hint': { zh: '拖动图片调整位置，滚动滚轮（或拖动滑块）缩放。', en: 'Drag the image to reposition, scroll (or drag the slider) to zoom.' },
  'crop.close': { zh: '关闭', en: 'Close' },
  'crop.confirm': { zh: '确定', en: 'Confirm' },
  'crop.cancel': { zh: '取消', en: 'Cancel' },
  'crop.failed': { zh: '图片处理失败，请重试', en: 'Image processing failed — please try again.' },

  // ---- 语言切换（英文版新增；按钮显示的是「切过去的语言」） ----
  // 值刻意做得极短：顶栏图标按钮只有 36×36，装不下 "English"。
  'locale.switch': { zh: 'EN', en: '中文' },
  'locale.switchTitle': { zh: 'Read in English', en: '用中文阅读' },

  // ---- 404 页（全新页面，中文起草后等用户确认） ----
  'notFound.title': { zh: '找不到这个页面', en: 'Page not found' },
  'notFound.desc': {
    zh: '你访问的页面不存在，或者已经搬走了。',
    en: 'The page you’re looking for doesn’t exist or has moved.',
  },
  'notFound.home': { zh: '回首页', en: 'Back home' },
};

export type DictKey = keyof typeof dict;

/** 分类 → 字典键（供 t() 取分类名，替代 CATEGORY_META[c].label 的硬编码中文） */
export const catKey = (c: Category): DictKey => `cat.${c}` as DictKey;

/** 小说连载状态 → 字典键 */
export const novelStatusKey = (s: string): DictKey => `cat.${s}` as DictKey;
