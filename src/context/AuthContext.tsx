import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
const AuthContext = createContext<any>({ user: null, loading: true });
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const authTimeout = setTimeout(() => {
      if (loading) {
        console.warn('Auth loading timed out, falling back to guest mode.');
        setLoading(false);
      }
    }, 3000);

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      clearTimeout(authTimeout);
      if (error) {
        console.error('Supabase getSession error:', error);
      }
      setUser(session?.user ?? null);
      setLoading(false);
    }).catch(err => {
      clearTimeout(authTimeout);
      console.error('Catch-all auth error:', err);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => {
      clearTimeout(authTimeout);
      subscription.unsubscribe();
    };
  }, []);
  return (
    <AuthContext.Provider value={{ user, loading, isLoggedIn: !!user, signOut: () => supabase.auth.signOut() }}>
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => useContext(AuthContext);