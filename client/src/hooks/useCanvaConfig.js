import { useEffect, useState } from 'react';
import { loadCanvaConfig } from '../services/canvaService';

export default function useCanvaConfig() {
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const apiKey = await loadCanvaConfig();
        if (!active) return;

        setEnabled(Boolean(apiKey));
        setError('');
      } catch (requestError) {
        if (!active) return;

        setEnabled(false);
        setError(requestError?.response?.data?.message || requestError?.message || 'Failed to load Canva settings.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  return { loading, enabled, error };
}
