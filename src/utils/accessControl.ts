export const OWNER_ADMIN_EMAIL = 'nobuhikokagamihara@gmail.com';
export const HIDDEN_ADMIN_HASH = '#atelier-admin';
export const HIDDEN_ADMIN_PATH = '/atelier-admin';

export interface AuthUserLike {
  email?: string | null;
  emailVerified?: boolean | null;
}

/**
 * Strictly grants admin privileges ONLY to the verified store owner account.
 * Every other user (guests, unverified accounts, or any other email) is strictly a customer.
 */
export function isOwnerAdminUser(user: AuthUserLike | null | undefined): boolean {
  if (!user || !user.emailVerified || !user.email) {
    return false;
  }
  return user.email.trim().toLowerCase() === OWNER_ADMIN_EMAIL;
}

export function resolveAccountRole(user: AuthUserLike | null | undefined): 'owner' | 'customer' | 'guest' {
  if (!user || !user.email) return 'guest';
  return isOwnerAdminUser(user) ? 'owner' : 'customer';
}

export function isHiddenAdminLocation(pathname: string, hash: string): boolean {
  const normalizedPath = pathname.replace(/\/+$/, '').toLowerCase();
  const normalizedHash = hash.trim().toLowerCase();
  return normalizedPath === HIDDEN_ADMIN_PATH || normalizedHash === HIDDEN_ADMIN_HASH;
}
