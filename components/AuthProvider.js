'use client';

// Real login: talks to the /api/auth/* routes. The login itself lives in a secure
// cookie set by the server, so the browser only keeps the user's public details here.

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

async function call(url, body, method = 'POST') {
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Something went wrong. Please try again.' };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'Cannot reach the server. Is it running?' };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // On every page load, ask the server who is logged in
  useEffect(() => {
    let alive = true;
    call('/api/auth/me', null, 'GET').then((r) => {
      if (!alive) return;
      setUser(r.ok ? r.user : null);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const finish = (r) => {
    if (r.ok) setUser(r.user);
    return r;
  };

  const login = useCallback(async (creds) => finish(await call('/api/auth/login', creds)), []);
  const register = useCallback(async (data) => finish(await call('/api/auth/register', data)), []);
  const demoLogin = useCallback(async (role) => finish(await call('/api/auth/demo', { role })), []);
  const logout = useCallback(async () => {
    await call('/api/auth/logout');
    setUser(null);
  }, []);
  const setAvailable = useCallback(async (value) => finish(await call('/api/auth/me', { isAvailableNow: value }, 'PATCH')), []);

  return (
    <AuthContext.Provider value={{ user, ready, login, register, demoLogin, logout, setAvailable }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
