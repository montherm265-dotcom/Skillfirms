import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { redeemEmailLink } from '@/lib/emailLink';
import { identifyUser, trackEvent } from '@/lib/monitoring';
import { assertPasswordNotLeaked } from '@/lib/leakedPassword';

const AuthContext = createContext(null);

// Identity is shared with Talfirms by construction: this signs up/in
// against the exact same Supabase Auth instance, so the same email +
// password works on both products, and `profile` below is the same
// public.profiles row Talfirms itself reads and writes.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [expertId, setExpertId] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    // get_my_profile() returns the owner's own row; a raw select('*') is
    // refused because profiles only grants the public columns to clients.
    const { data } = await supabase.rpc('get_my_profile');
    setProfile(data ?? null);
  }, []);

  // A real (non-catalog) expert account -- profile_id set, not just a
  // display_name placeholder row seeded for the course catalog (0006).
  const loadExpertStatus = useCallback(async (userId) => {
    if (!userId) {
      setExpertId(null);
      return;
    }
    const { data } = await supabase.from('skillfirms_experts').select('id').eq('profile_id', userId).maybeSingle();
    setExpertId(data?.id ?? null);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    redeemEmailLink(supabase).then(() => supabase.auth.getSession()).then(({ data }) => {
      setSession(data.session ?? null);
      identifyUser(data.session?.user?.id ?? null);
      loadProfile(data.session?.user?.id).finally(() => setLoading(false));
      loadExpertStatus(data.session?.user?.id);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      identifyUser(newSession?.user?.id ?? null);
      // Supabase holds its auth lock while this callback runs; querying the
      // database from inside it waits on that same lock (and sign-ins like
      // verifyOtp never finish). Load just after the callback returns.
      setTimeout(() => {
        loadProfile(newSession?.user?.id);
        loadExpertStatus(newSession?.user?.id);
      }, 0);
    });

    return () => sub.subscription.unsubscribe();
  }, [loadProfile, loadExpertStatus]);

  const signUp = useCallback(async ({ email, password, displayName, captchaToken }) => {
    await assertPasswordNotLeaked(password);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName || null },
        // Without this, the confirmation email falls back to the shared
        // Auth project's Site URL -- a stale localhost placeholder.
        // Point it at wherever this signup actually happened instead.
        emailRedirectTo: window.location.origin,
        ...(captchaToken ? { captchaToken } : {}),
      },
    });
    if (error) throw error;
    trackEvent("signed_up", { site: "skillfirms" });
    if (data.session) {
      setSession(data.session);
      await loadProfile(data.user?.id);
    }
    return { ...data, needsEmailConfirmation: !data.session };
  }, [loadProfile]);

  const signIn = useCallback(async ({ email, password, captchaToken }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password, ...(captchaToken ? { options: { captchaToken } } : {}) });
    if (error) throw error;
    if (data.session) setSession(data.session);
    await loadProfile(data.session?.user?.id);
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(() => loadProfile(session?.user?.id), [loadProfile, session]);

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    expertId,
    loading,
    signUp,
    signIn,
    signOut,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
