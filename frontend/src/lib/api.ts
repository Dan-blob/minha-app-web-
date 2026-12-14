// Camada centralizada de pedidos à API: anexa o token, trata erros e sessões expiradas.

const TOKEN_KEY = 'minha-app:token';
const USER_KEY = 'minha-app:user';

export type User = { id: number; username: string; email: string };

export function getStoredAuth(): { token: string; user: User } | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = localStorage.getItem(USER_KEY);
    if (!token || !user) return null;
    return { token, user: JSON.parse(user) as User };
  } catch {
    return null;
  }
}

export function storeAuth(token: string, user: User) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Sem localStorage (ex.: modo privado) a sessão só dura até recarregar.
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // ignorar
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong.';
}

// Evento disparado quando o servidor responde 401 a um pedido autenticado
// (token expirado/inválido). O AuthContext ouve-o e termina a sessão.
export const UNAUTHORIZED_EVENT = 'auth:unauthorized';

type Options = {
  method?: string;
  body?: unknown;
  // false nos pedidos de login/registo (não levam token e um 401 não é "sessão expirada").
  auth?: boolean;
};

export async function apiFetch<T = unknown>(path: string, options: Options = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const stored = getStoredAuth();
    if (stored) headers.Authorization = `Bearer ${stored.token}`;
  }

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }

  if (response.status === 401 && auth) {
    clearAuth();
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (${response.status}).`, response.status);
  }

  return data as T;
}
