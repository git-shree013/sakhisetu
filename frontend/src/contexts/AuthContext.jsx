import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

function readSession() {
  try {
    return JSON.parse(window.localStorage.getItem('sakhisetu-auth') || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(readSession);
  const setSession = (nextSession) => {
    window.localStorage.setItem('sakhisetu-auth', JSON.stringify(nextSession));
    setSessionState(nextSession);
  };
  const clearSession = () => {
    window.localStorage.removeItem('sakhisetu-auth');
    setSessionState(null);
  };

  const value = useMemo(() => ({
    session,
    user: session?.user || null,
    isLeader: ['leader', 'manager', 'admin'].includes(session?.user?.role),
    setSession,
    clearSession
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
