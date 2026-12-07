import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

async function fetchActiveMember(userId) {
  const { data, error } = await supabase
    .from('team_members')
    .select('id, user_id, email, display_name, role, is_active')
    .eq('user_id', userId)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export function useAuth() {
  const [session, setSession] = useState(null);
  const [member, setMember] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState('');

  const syncSession = useCallback(async (nextSession) => {
    if (!nextSession?.user?.id) {
      setSession(null);
      setMember(null);
      setAuthLoading(false);
      return;
    }

    try {
      const activeMember = await fetchActiveMember(nextSession.user.id);
      if (!activeMember || !activeMember.is_active) {
        await supabase.auth.signOut();
        setSession(null);
        setMember(null);
        setAuthError('Access denied: no active team membership found for this account.');
        return;
      }
      setSession(nextSession);
      setMember(activeMember);
      setAuthError('');
    } catch (err) {
      await supabase.auth.signOut();
      setSession(null);
      setMember(null);
      setAuthError(err?.message || 'Unable to verify team membership.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) syncSession(data.session ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) syncSession(nextSession ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [syncSession]);

  const signIn = useCallback(async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthError('Supabase is not configured.');
      return { error: new Error('Supabase is not configured.') };
    }
    setAuthError('');
    setAuthLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setAuthError(error.message || 'Invalid email or password.');
      setAuthLoading(false);
      return { error };
    }
    return { data };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    setAuthError('');
    await supabase.auth.signOut();
    setSession(null);
    setMember(null);
  }, []);

  return {
    session,
    user: session?.user ?? null,
    member,
    role: member?.role ?? null,
    authLoading,
    authError,
    isSupabaseConfigured,
    signIn,
    signOut,
  };
}
