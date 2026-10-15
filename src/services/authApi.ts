/**
 * Modular Authentication API Client
 *
 * Interacts with FitByMacro's authentication backend at https://api.fitbymacro.com
 * Endpoints:
 * - POST /api/auth/start
 * - POST /api/auth/verify-otp
 * - GET  /api/auth/me
 * - POST /api/auth/logout
 */

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'https://api.fitbymacro.com'
).replace(/\/+$/, '');

export const AUTH_TOKEN_KEY = 'fitbymacro_auth_token';

export interface StartAuthRequest {
  phone: string;
  name?: string;
  channel?: 'telegram' | 'whatsapp' | 'console';
}

export interface StartAuthResponse {
  success: boolean;
  message?: string;
  devCode?: string;
  channel?: string;
  error?: string;
  detail?: string;
  deepLinkUrl?: string;
}

export interface VerifyOtpRequest {
  phone: string;
  code: string;
  profile?: Record<string, any>;
}

export interface VerifyOtpResponse {
  success: boolean;
  token?: string;
  sessionToken?: string;
  user?: {
    id: string;
    name?: string;
    phone?: string;
    phoneNumber?: string;
  };
  error?: string;
  detail?: string;
  message?: string;
}

export interface AuthMeResponse {
  success: boolean;
  authenticated?: boolean;
  user?: {
    id: string;
    name?: string;
    phone?: string;
    email?: string;
    status?: string;
  };
  error?: string;
  detail?: string;
}

export interface LogoutResponse {
  success: boolean;
  message?: string;
}

/**
 * Builds full URL pointing to API backend or relative path
 */
export function buildApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (!API_BASE_URL) return cleanPath;
  return `${API_BASE_URL}${cleanPath}`;
}

/**
 * Reads token from localStorage
 */
export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

/**
 * Writes token to localStorage
 */
export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

/**
 * Clears token from localStorage
 */
export function clearStoredToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

/**
 * POST /api/auth/start
 * Initiates the authentication process for a given phone number and channel.
 * Returns opaque challenge deepLinkUrl from backend for Telegram.
 */
export async function startAuth(
  input: string | StartAuthRequest,
  channel?: 'telegram' | 'whatsapp' | 'console',
  name?: string
): Promise<StartAuthResponse> {
  const url = buildApiUrl('/api/auth/start');
  const payload: StartAuthRequest =
    typeof input === 'string'
      ? {
          phone: input.trim(),
          ...(channel ? { channel } : {}),
          ...(name?.trim() ? { name: name.trim() } : {}),
        }
      : {
          phone: input.phone.trim(),
          ...(input.name?.trim() ? { name: input.name.trim() } : {}),
          ...(input.channel ? { channel: input.channel } : {}),
        };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    throw new Error(data.error || data.detail || data.message || `Failed to start authentication (${response.status})`);
  }

  return data;
}

/**
 * POST /api/auth/verify-otp
 * Verifies the 4-digit OTP code against the backend and receives an authenticated session token.
 */
export async function verifyOtp(
  phone: string,
  code: string,
  profile?: Record<string, any>
): Promise<VerifyOtpResponse> {
  const url = buildApiUrl('/api/auth/verify-otp');
  const payload: VerifyOtpRequest = {
    phone: phone.trim(),
    code: code.trim(),
    ...(profile ? { profile } : {}),
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    throw new Error(data.error || data.detail || data.message || `Invalid verification code (${response.status})`);
  }

  const token = data.token || data.sessionToken;
  if (!token) {
    throw new Error('Verification succeeded on backend but no session token was provided.');
  }

  return data;
}

/**
 * GET /api/auth/me
 * Verifies if current stored session token is active, non-expired, and valid.
 */
export async function getAuthMe(token: string): Promise<AuthMeResponse> {
  if (!token) {
    return {
      success: false,
      authenticated: false,
      error: 'No token provided',
    };
  }

  const url = buildApiUrl('/api/auth/me');

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.status === 401 || response.status === 403) {
      return {
        success: false,
        authenticated: false,
        error: 'Session expired or invalid',
      };
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      return {
        success: false,
        authenticated: false,
        error: data.error || data.detail || 'Failed to authenticate user',
      };
    }

    return {
      success: true,
      authenticated: data.authenticated !== false,
      user: data.user,
    };
  } catch (err: any) {
    return {
      success: false,
      authenticated: false,
      error: err.message || 'Network error verifying session',
    };
  }
}

/**
 * POST /api/auth/logout
 * Revokes current session on backend and clears local storage.
 */
export async function logout(token?: string): Promise<LogoutResponse> {
  clearStoredToken();

  const url = buildApiUrl('/api/auth/logout');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
    });
    const data = await response.json().catch(() => ({}));
    return { success: response.ok && (data.success ?? true) };
  } catch {
    return { success: true };
  }
}
