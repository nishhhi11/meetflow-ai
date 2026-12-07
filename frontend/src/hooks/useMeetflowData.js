import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { fetchAllMeetflowData } from '../services/meetflowService';

const EMPTY_DATA = {
  meetings: [],
  tasks: [],
  reviewQueue: [],
  minutesList: [],
  notifications: [],
  activity: [],
};

export function useMeetflowData({ enabled = false, role = null } = {}) {
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!enabled || !role) return undefined;
    if (!isSupabaseConfigured) {
      let active = true;
      Promise.resolve().then(() => {
        if (!active) return;
        setIsLive(false);
        setLoading(false);
        setError('Supabase environment variables are not configured.');
      });
      return () => {
        active = false;
      };
    }

    let active = true;

    Promise.resolve()
      .then(() => {
        if (active) setLoading(true);
        return fetchAllMeetflowData(role);
      })
      .then((liveData) => {
        if (!active) return;
        setData(liveData);
        setIsLive(true);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load data from Supabase.');
        setIsLive(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, role]);

  const refresh = useCallback(async () => {
    if (!enabled || !role) return;
    if (!isSupabaseConfigured) {
      setIsLive(false);
      setLoading(false);
      setError('Supabase environment variables are not configured.');
      setData(EMPTY_DATA);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const liveData = await fetchAllMeetflowData(role);
      setData(liveData);
      setIsLive(true);
    } catch (err) {
      setError(err?.message || 'Failed to load data from Supabase.');
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  }, [enabled, role]);

  return {
    data,
    loading,
    error,
    isLive,
    isSupabaseConfigured,
    refresh,
  };
}
