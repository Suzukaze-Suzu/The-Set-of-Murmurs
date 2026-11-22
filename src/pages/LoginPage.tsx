import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLocale, useT } from '../i18n';
import {
  buildGitHubAuthorizeUrl,
  cleanGhQuery,
  completeGitHubLogin,
  fetchGhStatus,
  readGhCallback,
  takeCallbackOnce,
  takeGhNext,
  type GhStatus,
} from '../lib/githubLogin';

const REMEMBER_KEY = 'murmur_remembered';

/* GitHub 标记（Octicon mark，16×16）：用 currentColor 跟着按钮字色走，不新增颜色。 */
function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}

function generateMathCaptcha(): { text: string; answer: number } {
  // 两位数运算，增加难度防机器人
  const a = Math.floor(Math.random() * 20) + 5;
  const b = Math.floor(Math.random() * 20) + 5;
  const ops = ['+', '-', 'x'] as const;
  const op = ops[Math.floor(Math.random() * ops.length)];
  let answer: number;
  if (op === '+') answer = a + b;
  else if (op === '-') answer = a - b;
  else answer = a * b;
  return { text: a + ' ' + op + ' ' + b + ' = ?', answer };
}

export default function LoginPage() {
  const t = useT();
  usePageTitle(t('login.pageTitle'));
  const navigate = useNavigate();
  const { signIn, signUp, user } = useAuth();
  const { locale } = useLocale();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [remember, setRemember] = useState(true);
  const [captcha, setCaptcha] = useState(generateMathCaptcha);
  const [captchaInput, setCaptchaInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  /* GitHub 登录（2026-11-22）：按钮是否出现由数据库 `gh_status()` 决定；
     回跳带 ?code= 时在这里换会话（见下方 effect 与 lib/githubLogin.ts 的注释）。 */
  const [ghStatus, setGhStatus] = useState<GhStatus | null>(null);
  const [ghBusy, setGhBusy] = useState(false);

  // 载入时读取记住的邮箱和密码
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.password) setPassword(parsed.password);
      }
    } catch { /* ignore */ }
  }, []);

  /* ── GitHub 登录（2026-11-22）──────────────────────────────────────────────
     ① 从 GitHub 回跳（?code=&state=）：state 对得上才把 code 交给数据库换会话；
     ② 没有回跳参数：问一次 `gh_status()`，配好了才把按钮放出来。
     `takeCallbackOnce()` 是模块级标记——React 18 开发态会把 effect 跑两遍，
     而 OAuth code 只能用一次，第二遍会把「已成功」变成「授权失效」。 */
  useEffect(() => {
    const cb = readGhCallback();
    if (cb.kind === 'denied') {
      cleanGhQuery();
      setError(t('login.ghErrDenied'));
      return;
    }
    if (cb.kind === 'code') {
      if (!takeCallbackOnce()) return;
      cleanGhQuery();
      setGhBusy(true);
      setInfo(t('login.ghVerifying'));
      (async () => {
        const res = await completeGitHubLogin(cb.code, cb.state);
        setGhBusy(false);
        if (!res.ok) {
          setInfo(null);
          setError(ghError(res.error));
          return;
        }
        setInfo(null);
        window.location.replace(takeGhNext());
      })();
      return;
    }
    fetchGhStatus().then((s) => setGhStatus(s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveRemembered = () => {
    try {
      if (remember) {
        localStorage.setItem(REMEMBER_KEY, JSON.stringify({ email: email.trim(), password }));
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }
    } catch { /* ignore */ }
  };

  /* GitHub 失败原因 → 人话。数据库回的是 `gh_xxx` 短码（见 first/gh-login/gh-login-v2.sql）。
     v2 起多两位演员：`gh_prepare` 的具体错误（gh_token_ 系、gh_user_ 系…），以及
     signInWithPassword 的原生报错（Invalid login credentials）。都归到「换码失败」那句。 */
  const ghError = (raw: string) => {
    const msg = String(raw || '');
    if (msg.includes('gh_not_configured')) return t('login.ghErrNotConfigured');
    if (msg.includes('gh_state_mismatch')) return t('login.ghErrState');
    if (
      msg.includes('gh_token_') ||
      msg.includes('gh_user_') ||
      msg.includes('gh_session_') ||
      msg.includes('gh_prepare') ||
      msg.includes('gh_no_session') ||
      /Invalid login credentials/i.test(msg)
    ) {
      return t('login.ghErrExchange');
    }
    if (/Failed to fetch|NetworkError|Load failed|aborted/i.test(msg)) return t('login.ghErrNetwork');
    return t('login.ghErrGeneric') + (msg ? '（' + msg + '）' : '');
  };

  /* 点按钮：拼 GitHub 授权地址（state 存 sessionStorage），整页跳过去。
     成功后回跳本站 `/login`，由上面那个 effect 接手。 */
  const startGitHub = () => {
    setError(null);
    setInfo(null);
    if (!ghStatus) return;
    const url = buildGitHubAuthorizeUrl(ghStatus, locale === 'en' ? '/en/' : '/');
    if (!url) {
      setError(t('login.ghErrGeneric'));
      return;
    }
    window.location.assign(url);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (loading) return;

    if (mode === 'signup') {
      if (!/(?=.*[A-Za-z])(?=.*\d).{8,}/.test(password)) {
        setError(t('login.errPasswordRule'));
        setCaptcha(generateMathCaptcha());
        return;
      }
      if (password !== confirm) {
        setError(t('login.errPasswordMismatch'));
        setCaptcha(generateMathCaptcha());
        return;
      }
      if (String(captcha.answer) !== captchaInput.trim()) {
        setError(t('login.errCaptcha'));
        setCaptcha(generateMathCaptcha());
        setCaptchaInput('');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        saveRemembered();
        const { error } = await signIn(email, password, remember);
        if (error) setError(error);
        else navigate('/');
      } else {
        const { error, session } = await signUp(email, password);
        if (error) setError(error);
        else if (session) {
          navigate('/');   // 免邮箱验证：注册即登录
        } else {
          setInfo(t('login.verifySent'));
          setPassword('');
          setConfirm('');
          setCaptchaInput('');
          setCaptcha(generateMathCaptcha());
          setMode('signin');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  /* 登录／注册两态互切：报头下面那排 `.seg` 分段键与底部「去注册」文字链都走这里
     （切态同时清错误、换一道验证码）。 */
  const goMode = (m: 'signin' | 'signup') => {
    setMode(m);
    setError(null); setInfo(null);
    setCaptcha(generateMathCaptcha()); setCaptchaInput('');
  };
  const switchMode = () => goMode(mode === 'signin' ? 'signup' : 'signin');

  /* 显示／隐藏密码：两个密码框（密码 ＋ 确认密码）共用一枚开关。
     原版是两个框各挂一只眼睛图标（SVG）；N1 这套语汇里没有图标按钮，
     收成 `.gfoot` 里一枚小字按钮。功能没少，控件少了一只。 */
  const reveal = () => {
    const next = !showPassword;
    setShowPassword(next);
    setShowConfirm(next);
  };

  /* ══════════════════════════════════════════════════════════════════════════════
     页身（2026-10-09「登录，个人主页和翻译界面未统一风格」）
     ──────────────────────────────────────────────────────────────────────────────
     这一页原来长在 Layout **之外**（`App.tsx` 里单独一条路由），页身是一整张五色渐变
     毛玻璃卡（`.login-page/.login-card-*`，index.css 597–642），连报头报尾都没有。
     本轮：① 路由移进 Layout；② 页身换成样张已有的三件 ——
       `.pagehead`（页头：kicker ＋ 大标题 ＋ 导语）
       `.seg`     （分段键：登录／注册，与小说阅读器同款）
       `.gform`   （留言板那套表单：细下划线输入框 ＋ `.gfoot` 动作行）
     ⚠️ 刻意去掉的只有装饰：左上角那枚 `.login-card-close`（×）—— 现在报头里本来就有
        「首页」与「登录」，多一枚 × 是重复；以及输入框里的两只 SVG 图标。
     回退＝把 `App.tsx` 那条 `<Route path="/login">` 移回 `LayoutRoute` 之外即可
     （`index.css` 里旧皮肤一行未删，随时能长回来）。
     ══════════════════════════════════════════════════════════════════════════════ */
  return (
    <>
      <section className="pagehead pagehead-auth">
        <div className="pagehead-txt">
          <div className="kicker">{mode === 'signin' ? 'SIGN IN' : 'SIGN UP'}</div>
          <h1>{mode === 'signin' ? t('login.headSignIn') : t('login.headSignUp')}</h1>
          <p className="lede">{mode === 'signin' ? t('login.subSignIn') : t('login.subSignUp')}</p>
        </div>
      </section>

      <section className="sec">
        {/* 模式切换：照 N1 的 `.seg` 分段键（与小说阅读器的「上一章／目录」同款规格） */}
        <div className="seg">
          <button type="button" className={mode === 'signin' ? 'on' : undefined} onClick={() => goMode('signin')}>
            {t('login.signIn')}
          </button>
          <button type="button" className={mode === 'signup' ? 'on' : undefined} onClick={() => goMode('signup')}>
            {t('login.signUp')}
          </button>
        </div>

        {/* GitHub 登录（2026-11-22，用户「我希望登录能用github」）：
            按钮只在数据库 `gh_status()` 说「配好了」时出现（Client ID/Secret 不在这里）。
            已登录的人不显示——免得「登录」页在已登录态还劝你换号。
            样式在 `n1-app.css` 第 ㉑ 段：细线方框＋Octicon，与 `.seg` 同族，不新增颜色。 */}
        {ghStatus?.enabled && !user && (
          <>
            <div className="gh-auth">
              <button type="button" className="gh-btn" onClick={startGitHub} disabled={ghBusy || loading}>
                <GitHubMark />
                <span>{t('login.ghSignIn')}</span>
              </button>
              <p className="gnote gh-note">{t('login.ghNote')}</p>
            </div>
            <div className="gh-or">
              <span>{t('login.ghOr')}</span>
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="gform gform-auth">
          {info && <p className="note-box">{info}</p>}
          {error && <p className="note-box note-err">{error}</p>}

          {/* 邮箱 / 密码：每格左上方一行小字标签（`.glabel`，2026-10-09 用户拍板 A）。
              改前格子里只有 placeholder，一打字那行提示就没了——注册档四格打完就分不清谁是谁。 */}
          <div className="grow">
            <div className="fld">
              <label className="glabel" htmlFor="login-email">{t('login.lblEmail')}</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="fld">
              <label className="glabel" htmlFor="login-password">{t('login.lblPassword')}</label>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder={t('login.password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />
            </div>
          </div>

          {/* 确认密码：独占一行（`.grow` 的单子元素被 n1-app.css 铺满整行，不留半格空） */}
          {mode === 'signup' && (
            <div className="grow">
              <div className="fld">
                <label className="glabel" htmlFor="login-confirm">{t('login.lblConfirm')}</label>
                <input
                  id="login-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </div>
            </div>
          )}

          {/* 人机验证：样张里没有这一件 —— 左＝算术题（`.cap-q`），右＝答案格。
              标签跨两列（`.fld-cap`），窄屏那档竖排（n1-app.css 的 860px 媒体查询）。 */}
          {mode === 'signup' && (
            <div className="grow">
              <div className="fld fld-cap">
                <label className="glabel" htmlFor="login-captcha">{t('login.lblCaptcha')}</label>
                <span className="cap-q">{captcha.text}</span>
                <input
                  id="login-captcha"
                  type="text"
                  placeholder={t('login.captchaAnswer')}
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  required
                  aria-label={t('login.captchaAnswer')}
                />
              </div>
            </div>
          )}

          <div className="gfoot">
            {mode === 'signin' && (
              <label className="gnote login-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>{t('login.remember')}</span>
              </label>
            )}
            <button type="button" className="tbtn" onClick={reveal}>
              {showPassword ? t('login.hidePassword') : t('login.showPassword')}
            </button>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? t('login.submitting') : (mode === 'signin' ? t('login.signIn') : t('login.signUp'))}
            </button>
          </div>
        </form>

        <p className="auth-switch">
          <span>{mode === 'signin' ? t('login.noAccount') : t('login.haveAccount')}</span>
          <button type="button" onClick={switchMode} className="tbtn">
            {mode === 'signin' ? t('login.goSignUp') : t('login.goSignIn')}
          </button>
        </p>
      </section>
    </>
  );
}
