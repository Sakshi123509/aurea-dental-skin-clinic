import { useEffect, useState } from 'react';
import { fetchClinicSettings } from '@/services/publicService';
import type { ClinicSettings } from '@/services/types';

let cached: ClinicSettings | null = null;

export function useClinicSettings() {
  const [settings, setSettings] = useState<ClinicSettings | null>(cached);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    if (cached) return;
    let mounted = true;
    fetchClinicSettings()
      .then((s) => {
        cached = s;
        if (mounted) setSettings(s);
      })
      .catch(() => null)
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  return { settings, loading };
}
