const SESSION_KEY = 'admin_token';
const SESSION_EXPIRY_KEY = 'admin_token_expiry';

export function getStoredToken(): string | null {
  const token = sessionStorage.getItem(SESSION_KEY);
  const expiry = sessionStorage.getItem(SESSION_EXPIRY_KEY);
  if (token && expiry) {
    if (Date.now() > Number(expiry)) {
      clearSession();
      return null;
    }
  }
  return token;
}

export function storeToken(token: string, expiresInSeconds: number = 3600): void {
  sessionStorage.setItem(SESSION_KEY, token);
  sessionStorage.setItem(SESSION_EXPIRY_KEY, String(Date.now() + expiresInSeconds * 1000));
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_EXPIRY_KEY);
}

export function hasToken(): boolean {
  return getStoredToken() !== null;
}
