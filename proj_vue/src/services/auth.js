import { reactive } from 'vue';
import http, { TOKEN_KEY, USER_KEY } from './http';

export const authState = reactive({
  user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
  token: localStorage.getItem(TOKEN_KEY) || '',
  online: false,
});

function persist(user, token) {
  authState.user = user;
  authState.token = token;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(TOKEN_KEY, token);
}

/**
 * 登录：调用后端 JWT 登录接口（系统要求完整闭环，不再降级为本地演示账号）
 */
export async function login(role, account, password) {
  try {
    const res = await http.post('/auth/login', { account, password, role });
    if (res && res.token) {
      persist(res.user, res.token);
      authState.online = true;
      return { ok: true, online: true, user: res.user };
    }
    throw new Error('登录响应异常');
  } catch (e) {
    const message = e?.response?.data?.message || e?.message || '登录失败，请确认后端服务已启动';
    throw new Error(message);
  }
}

export async function fetchProfile() {
  try {
    const res = await http.get('/auth/me');
    if (res?.user) {
      authState.user = res.user;
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    }
  } catch (e) {
    /* ignore */
  }
}

export function logout() {
  authState.user = null;
  authState.token = '';
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function roleHome(role) {
  if (role === 'teacher') return '/teacher/dashboard';
  if (role === 'student') return '/student/home';
  if (role === 'admin') return '/admin/dashboard';
  return '/login';
}
