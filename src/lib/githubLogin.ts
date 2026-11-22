/**
 * GitHub 登录（2026-11-22）
 * ─────────────────────────────────────────────────────────────────────────────
 * 用户原话：「我希望登录能用github」。
 *
 * 与 Supabase 原生 `signInWithOAuth({provider:'github'})` 的区别：
 *   原生流程要让浏览器亲访 `https://<ref>.supabase.co/auth/v1/authorize` 与 `/callback`，
 *   而墙内这条腿是被掐断的（本站所有实时数据正是因此才改走同源 `/api/sb`）。
 *   所以这里只做两步：
 *     ① 浏览器 → `github.com/login/oauth/authorize`（github.com 墙内可达）；
 *     ② 回跳到本站 `/login?code=…` 后，把 code 交给数据库函数 `public.gh_prepare`，
 *        由它去换 token、映射账号；随后浏览器用一次性临时密码登录、再调 `gh_finish`
 *        还原原密码（详见下面 completeGitHubLogin 的注释）。
 *
 * 前端只负责：state（CSRF）→ 拼授权地址 → 回跳后调 RPC → setSession。
 * Client ID / callback 地址由数据库 `gh_status()` 下发（Client ID 本来就是公开值），
 * Client Secret 只存在数据库 `gh_auth.config`，前端永远看不到。
 */
import { supabase } from './supabase';

export interface GhStatus {
  enabled: boolean;
  client_id: string;
  redirect_uri: string;
}

export type GhCallback =
  | { kind: 'none' }
  | { kind: 'denied'; error: string }
  | { kind: 'code'; code: string; state: string };

const STATE_KEY = 'gh_oauth_state';
const NEXT_KEY = 'gh_oauth_next';
const DEFAULT_NEXT = '/';

/** 模块级防重入：React 18 开发态会把 effect 跑两遍，而 OAuth code 只能用一次。 */
let callbackTaken = false;

function readStorage(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): boolean {
  try {
    window.sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function removeStorage(key: string) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/** 32 位十六进制随机 state（CSRF）。 */
function randomState(): string {
  const bytes = new Uint8Array(16);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** 读取 `gh_status()`：按钮只在数据库配好 Client ID/Secret 后才出现。 */
export async function fetchGhStatus(): Promise<GhStatus | null> {
  try {
    const { data, error } = await supabase.rpc('gh_status');
    if (error || !data) return null;
    const d = data as Record<string, unknown>;
    return {
      enabled: !!d.enabled,
      client_id: String(d.client_id || ''),
      redirect_uri: String(d.redirect_uri || ''),
    };
  } catch {
    return null;
  }
}

/**
 * 拼 GitHub 授权地址并返回（由调用方决定何时跳）。
 * `next`＝登录成功后要整页跳回的站内路径（例如 `/` 或 `/en/`）。
 * 返回 null 表示本地存不了 state（隐私模式）或配置不全。
 */
export function buildGitHubAuthorizeUrl(status: GhStatus, next = DEFAULT_NEXT): string | null {
  if (!status.enabled || !status.client_id || !status.redirect_uri) return null;
  const state = randomState();
  if (!writeStorage(STATE_KEY, state)) return null;
  writeStorage(NEXT_KEY, next);
  const params = new URLSearchParams({
    client_id: status.client_id,
    redirect_uri: status.redirect_uri,
    scope: 'read:user user:email',
    state,
    allow_signup: 'true',
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

/** 解析当前 URL 上的 OAuth 回跳参数（code / error）。 */
export function readGhCallback(): GhCallback {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  const err = params.get('error');
  if (err) return { kind: 'denied', error: err };
  if (code) return { kind: 'code', code, state: state || '' };
  return { kind: 'none' };
}

/**
 * 把 code 换成会话。**两段式**（2026-11-22 线上踩过坑后改的）：
 *
 *   v1 是「数据库一个函数包到底」：改密码 → 同一个事务里调 GoTrue 换 session。
 *   线上实测必然 400 `invalid_credentials` —— GoTrue 走另一条数据库连接，读不到我们
 *   还没提交的 `encrypted_password`，比对的是旧密码。这是 MVCC 可见性，不是密钥问题。
 *
 *   v2 拆成两段，让两者落在不同事务：
 *     ① `gh_prepare(code)`：换码 → 映射/建号 → 存旧哈希并把密码改成一次性随机值 → 提交；
 *     ② 浏览器 `signInWithPassword({ email, temp_password })`：新事务，GoTrue 看得见；
 *     ③ `gh_finish(token)`：把原密码哈希写回（幂等，失败也不挡登录）。
 */
export async function completeGitHubLogin(
  code: string,
  state: string,
): Promise<{ ok: true; isAdmin: boolean; login: string } | { ok: false; error: string }> {
  const expected = readStorage(STATE_KEY);
  if (!expected || expected !== state) return { ok: false, error: 'gh_state_mismatch' };

  let prep: Record<string, unknown> | null = null;
  let message = '';
  try {
    const res = await supabase.rpc('gh_prepare', { p_code: code });
    prep = (res.data || null) as Record<string, unknown> | null;
    message = res.error?.message || '';
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'gh_network' };
  }
  if (message) return { ok: false, error: message };
  if (!prep || !prep.ok) return { ok: false, error: String(prep?.error || 'gh_prepare_failed') };

  const email = String(prep.email || '');
  const tempPassword = String(prep.temp_password || '');
  const finishToken = String(prep.finish_token || '');
  if (!email || !tempPassword) return { ok: false, error: 'gh_no_session' };

  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password: tempPassword });
    if (error) return { ok: false, error: error.message };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'gh_network' };
  } finally {
    // 无论成败都把原密码还原（临时密码只活这一次往返）
    if (finishToken) {
      try {
        await supabase.rpc('gh_finish', { p_token: finishToken });
      } catch {
        /* 还原失败不挡登录；库里 2 分钟后也会自动还原残留 */
      }
    }
  }

  removeStorage(STATE_KEY);
  return { ok: true, isAdmin: !!prep.is_admin, login: String(prep.login || '') };
}

/** 叫出 / 取回登录成功后该回哪一页（一次性）。 */
export function takeGhNext(): string {
  const next = readStorage(NEXT_KEY) || DEFAULT_NEXT;
  removeStorage(NEXT_KEY);
  return next.startsWith('/') ? next : DEFAULT_NEXT;
}

/** 防重入标记：同一个回跳只处理一次（StrictMode 会双跑 effect）。 */
export function takeCallbackOnce(): boolean {
  if (callbackTaken) return false;
  callbackTaken = true;
  return true;
}

/** 把地址栏上的 ?code/?state 清掉（避免留在历史记录/Referer 里）。 */
export function cleanGhQuery() {
  try {
    window.history.replaceState(null, '', window.location.pathname);
  } catch {
    /* ignore */
  }
}
