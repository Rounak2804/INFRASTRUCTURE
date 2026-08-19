import { useState, useEffect, useRef, useCallback } from 'react';
import { getPendingQueue, getPhotosForUpdate, markSynced, updateRetryInfo } from '../utils/syncQueue';

const API_BASE = 'http://localhost:8000/api/v1';
const RETRY_INTERVAL_MS = 30000; // 30 seconds fallback polling
const MAX_RETRIES = 5;

export function useSyncManager(token) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState('idle'); // idle | syncing | success | partial_failure
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [syncLog, setSyncLog] = useState([]);
  const isSyncingRef = useRef(false);
  const retryTimerRef = useRef(null);

  // Update pending count
  const refreshPendingCount = useCallback(async () => {
    try {
      const queue = await getPendingQueue();
      setPendingCount(queue.length);
    } catch (e) {
      // ignore
    }
  }, []);

  // Upload a photo blob
  async function uploadPhoto(blob, projectId, token) {
    const formData = new FormData();
    formData.append('file', blob, `photo_${Date.now()}.jpg`);
    formData.append('project_id', projectId);
    const res = await fetch(`${API_BASE}/photos/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });
    if (!res.ok) throw new Error('Photo upload failed');
    const data = await res.json();
    return data.photo_url;
  }

  // Process a single queue item
  async function processSingleItem(item) {
    try {
      let photoUrl = item.data.photo_url;

      // Upload photo blobs first if any
      if (item.hasPhotos) {
        const photos = await getPhotosForUpdate(item.localId);
        if (photos.length > 0 && token) {
          photoUrl = await uploadPhoto(photos[0].blob, item.data.project_id, token);
        }
      }

      const payload = { ...item.data, photo_url: photoUrl };
      const res = await fetch(`${API_BASE}/field-updates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Server error');
      }

      await markSynced(item.localId);
      return { success: true, localId: item.localId };
    } catch (err) {
      const newRetryCount = (item.retryCount || 0) + 1;
      await updateRetryInfo(item.localId, newRetryCount, err.message);
      return { success: false, localId: item.localId, error: err.message };
    }
  }

  // Main sync function
  const syncNow = useCallback(async () => {
    if (isSyncingRef.current || !navigator.onLine) return;
    
    const queue = await getPendingQueue();
    if (queue.length === 0) {
      setSyncStatus('idle');
      return;
    }

    isSyncingRef.current = true;
    setSyncStatus('syncing');
    addLog(`Syncing ${queue.length} updates...`);

    const results = await Promise.all(queue.map(processSingleItem));
    const succeeded = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    isSyncingRef.current = false;
    setLastSyncTime(new Date());
    await refreshPendingCount();

    if (failed === 0) {
      setSyncStatus('success');
      addLog(`All ${succeeded} updates synced successfully.`);
    } else {
      setSyncStatus('partial_failure');
      addLog(`${succeeded} synced, ${failed} failed. Will retry.`);
    }
  }, [token, refreshPendingCount]);

  function addLog(msg) {
    setSyncLog(prev => [{ msg, time: new Date().toISOString() }, ...prev].slice(0, 20));
  }

  // Listen to browser online/offline events
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      addLog('Network connection restored. Starting sync...');
      // Small delay to let the connection stabilize
      setTimeout(() => syncNow(), 1500);
    }

    function handleOffline() {
      setIsOnline(false);
      addLog('Network connection lost. Updates will be saved locally.');
      setSyncStatus('idle');
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncNow]);

  // Periodic fallback polling
  useEffect(() => {
    retryTimerRef.current = setInterval(async () => {
      if (navigator.onLine && !isSyncingRef.current) {
        const queue = await getPendingQueue();
        if (queue.length > 0) {
          syncNow();
        }
      }
    }, RETRY_INTERVAL_MS);

    return () => clearInterval(retryTimerRef.current);
  }, [syncNow]);

  // Initial count refresh
  useEffect(() => {
    refreshPendingCount();
  }, [refreshPendingCount]);

  return {
    isOnline,
    syncStatus,
    pendingCount,
    lastSyncTime,
    syncLog,
    syncNow,
    refreshPendingCount,
  };
}
