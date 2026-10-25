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

import { getUserBrowserTimezone } from '../utils/dateTime';

export const API_BASE_URL = (
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'https://api.fitbymacro.com'
).replace(/\/+$/, '');

export const AUTH_TOKEN_KEY = 'fitbymacro_auth_token';

export interface StartAuthRequest {
  phone: string;
  name?: string;
  channel?: 'telegram' | 'whatsapp' | 'console';
  country?: string; // ISO 3166-1 alpha-2, e.g. 'IL', 'US', 'GB'
}

export interface StartAuthResponse {
  success: boolean;
  message?: string;
  devCode?: string;
  channel?: string;
  error?: string;
  detail?: string;
  deepLinkUrl?: string;
  whatsapp_link?: string;
  telegram_link?: string;
  isExistingUser?: boolean;
  registeredName?: string;
}

export interface VerifyOtpRequest {
  phone: string;
  code: string;
  country?: string; // ISO 3166-1 alpha-2, e.g. 'IL', 'US', 'GB'
  profile?: Record<string, any>;
}

export interface VerifyOtpResponse {
  success: boolean;
  token?: string;
  sessionToken?: string;
  isExistingUser?: boolean;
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

export interface UserEntitlement {
  allowed: boolean;
  reason?: string;
  status?: string;
  plan?: string;
  [key: string]: any;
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
    trialEndsAt?: string | null;
    timezone?: string | null;
    [key: string]: any;
  };
  entitlement?: UserEntitlement;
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
 * Safely handles legacy ?token= in URL:
 * 1. Checks if ?token= exists in window.location query params.
 * 2. If present, only writes it to storage if NO valid token is already saved in localStorage.
 * 3. Immediately removes the token query parameter from window.location using window.history.replaceState.
 * 4. Never prints or logs the token.
 * 5. Returns the active token (existing stored token or newly migrated token).
 */
export function handleLegacyUrlToken(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const url = new URL(window.location.href);
    const legacyToken = url.searchParams.get('token');
    const existingToken = getStoredToken();

    if (legacyToken) {
      if (!existingToken) {
        setStoredToken(legacyToken);
      }
      url.searchParams.delete('token');
      const cleanPath = url.pathname + (url.search ? url.search : '') + url.hash;
      window.history.replaceState(null, '', cleanPath);
      return existingToken || legacyToken;
    }

    return existingToken;
  } catch {
    return getStoredToken();
  }
}

/**
 * POST /api/auth/start
 * Initiates the authentication process for a given phone number and channel.
 * Returns opaque challenge deepLinkUrl from backend for Telegram.
 */
/**
 * POST /api/auth/start
 * Initiates the authentication process for a given phone number and channel.
 * Returns opaque challenge deepLinkUrl from backend for Telegram.
 * Supports optional ISO 3166-1 alpha-2 country code.
 */
export async function startAuth(
  input: string | StartAuthRequest,
  channel?: 'telegram' | 'whatsapp' | 'console',
  nameOrCountry?: string,
  country?: string
): Promise<StartAuthResponse> {
  const url = buildApiUrl('/api/auth/start');
  let payload: StartAuthRequest;

  if (typeof input === 'string') {
    let resolvedName: string | undefined;
    let resolvedCountry: string | undefined;

    if (country !== undefined) {
      resolvedName = nameOrCountry;
      resolvedCountry = country;
    } else if (nameOrCountry) {
      const trimmed = nameOrCountry.trim();
      // If 3rd parameter is a 2-letter code (e.g. 'IL', 'US') and country was omitted, treat as country
      if (trimmed.length === 2 && /^[A-Za-z]{2}$/.test(trimmed)) {
        resolvedCountry = trimmed;
      } else {
        resolvedName = trimmed;
      }
    }

    payload = {
      phone: input.trim(),
      ...(channel ? { channel } : {}),
      ...(resolvedName && resolvedName.trim() ? { name: resolvedName.trim() } : {}),
      ...(resolvedCountry && resolvedCountry.trim() ? { country: resolvedCountry.trim().toUpperCase() } : {}),
    };
  } else {
    payload = {
      phone: input.phone.trim(),
      ...(input.channel ? { channel: input.channel } : {}),
      ...(input.name && input.name.trim() ? { name: input.name.trim() } : {}),
      ...(input.country && input.country.trim() ? { country: input.country.trim().toUpperCase() } : {}),
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Timezone': getUserBrowserTimezone(),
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
 * Supports optional ISO 3166-1 alpha-2 country code and user profile data.
 */
export async function verifyOtp(
  phoneOrRequest: string | VerifyOtpRequest,
  code?: string,
  countryOrProfile?: string | Record<string, any>,
  maybeProfile?: Record<string, any>
): Promise<VerifyOtpResponse> {
  const url = buildApiUrl('/api/auth/verify-otp');
  let payload: VerifyOtpRequest;

  if (typeof phoneOrRequest === 'object') {
    const profileCountry = phoneOrRequest.profile?.country;
    const resolvedCountry =
      phoneOrRequest.country?.trim() ||
      (typeof profileCountry === 'string' ? profileCountry.trim() : undefined);

    payload = {
      phone: phoneOrRequest.phone.trim(),
      code: (phoneOrRequest.code || '').trim(),
      ...(resolvedCountry ? { country: resolvedCountry.toUpperCase() } : {}),
      ...(phoneOrRequest.profile ? { profile: phoneOrRequest.profile } : {}),
    };
  } else {
    let resolvedCountry: string | undefined;
    let resolvedProfile: Record<string, any> | undefined;

    if (typeof countryOrProfile === 'string') {
      resolvedCountry = countryOrProfile.trim();
      resolvedProfile = maybeProfile;
    } else if (typeof countryOrProfile === 'object' && countryOrProfile !== null) {
      resolvedProfile = countryOrProfile;
      resolvedCountry =
        typeof maybeProfile === 'string'
          ? maybeProfile
          : typeof countryOrProfile.country === 'string'
          ? countryOrProfile.country
          : undefined;
    }

    payload = {
      phone: phoneOrRequest.trim(),
      code: (code || '').trim(),
      ...(resolvedCountry ? { country: resolvedCountry.toUpperCase() } : {}),
      ...(resolvedProfile ? { profile: resolvedProfile } : {}),
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Timezone': getUserBrowserTimezone(),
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
        'X-Timezone': getUserBrowserTimezone(),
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
      entitlement: data.entitlement,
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
    'X-Timezone': getUserBrowserTimezone(),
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
