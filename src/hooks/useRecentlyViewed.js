import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const STORAGE_KEY_PREFIX = 'homilife_recently_viewed_';

export function useRecentlyViewed() {
  const { user } = useAuth();
  const storageKey = `${STORAGE_KEY_PREFIX}${user?.id || 'guest'}`;
  const [recentIds, setRecentIds] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setRecentIds(raw ? JSON.parse(raw) : []);
    } catch {
      setRecentIds([]);
    }
  }, [storageKey]);

  const recordView = useCallback(
    (propertyId) => {
      if (!propertyId) return;
      setRecentIds((prev) => {
        const next = [propertyId, ...prev.filter((id) => id !== propertyId)].slice(0, 10);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota issues
        }
        return next;
      });
    },
    [storageKey]
  );

  return { recentIds, recordView };
}
