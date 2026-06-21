/**
 * ValueLead Auth Service
 * localStorage-based authentication with SHA-256 password hashing.
 * Supports register, login, logout, and session management.
 * Multi-user ready: each user gets an isolated data namespace.
 */

export interface VLUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

const USERS_KEY = 'vl_users';
const SESSION_KEY = 'vl_session';

// ── Hashing ──────────────────────────────────────────────────

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + '_vl_salt_2026');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ── Storage Helpers ──────────────────────────────────────────

function getStoredUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// ── Public API ───────────────────────────────────────────────

export async function register(
  name: string,
  email: string,
  password: string
): Promise<{ success: true; user: VLUser } | { success: false; error: string }> {
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  if (!trimmedName || !trimmedEmail || !password) {
    return { success: false, error: 'All fields are required.' };
  }

  if (password.length < 4) {
    return { success: false, error: 'Password must be at least 4 characters.' };
  }

  const users = getStoredUsers();
  const existing = users.find((u) => u.email === trimmedEmail);
  if (existing) {
    return { success: false, error: 'An account with this email already exists.' };
  }

  const passwordHash = await hashPassword(password);
  const newUser: StoredUser = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: trimmedName,
    email: trimmedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveStoredUsers(users);

  const session: VLUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    createdAt: newUser.createdAt,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  return { success: true, user: session };
}

export async function login(
  email: string,
  password: string
): Promise<{ success: true; user: VLUser } | { success: false; error: string }> {
  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail || !password) {
    return { success: false, error: 'Email and password are required.' };
  }

  const users = getStoredUsers();
  const user = users.find((u) => u.email === trimmedEmail);
  if (!user) {
    return { success: false, error: 'No account found with this email.' };
  }

  const passwordHash = await hashPassword(password);
  if (user.passwordHash !== passwordHash) {
    return { success: false, error: 'Invalid password. Please try again.' };
  }

  const session: VLUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  return { success: true, user: session };
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser(): VLUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Quick demo login: creates a demo account if it doesn't exist, or logs in if it does.
 */
export async function demoLogin(): Promise<VLUser> {
  const demoEmail = 'demo@valuelead.app';
  const demoPassword = 'demo2026';
  const demoName = 'Demo User';

  const result = await login(demoEmail, demoPassword);
  if (result.success) {
    return result.user;
  }

  // Account doesn't exist yet — register
  const regResult = await register(demoName, demoEmail, demoPassword);
  if (regResult.success) {
    return regResult.user;
  }

  // Fallback (should never happen)
  throw new Error('Failed to create demo account');
}
