/**
 * IndexedDB-based Sync Queue for Nirman Drishti Field Updates
 * Persists field updates across browser restarts.
 */

const DB_NAME = 'nirman_drishti_sync';
const DB_VERSION = 1;
const STORE_NAME = 'field_updates_queue';
const PHOTO_STORE = 'offline_photos';

let db = null;

function openDB() {
  if (db) return Promise.resolve(db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const database = e.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'localId' });
        store.createIndex('status', 'status', { unique: false });
      }
      if (!database.objectStoreNames.contains(PHOTO_STORE)) {
        database.createObjectStore(PHOTO_STORE, { keyPath: 'localId' });
      }
    };
    req.onsuccess = (e) => {
      db = e.target.result;
      resolve(db);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function enqueueUpdate(updateData, photoBlobs = []) {
  const database = await openDB();
  const localId = `OFF-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  const item = {
    localId,
    clientUpdateId: updateData.client_update_id || localId,
    data: { ...updateData, client_update_id: updateData.client_update_id || localId },
    status: 'PENDING',
    retryCount: 0,
    lastError: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    hasPhotos: photoBlobs.length > 0,
    photoCount: photoBlobs.length,
  };

  return new Promise((resolve, reject) => {
    const tx = database.transaction([STORE_NAME, PHOTO_STORE], 'readwrite');
    tx.objectStore(STORE_NAME).put(item);

    // Store photo blobs
    if (photoBlobs.length > 0) {
      const photoStore = tx.objectStore(PHOTO_STORE);
      photoBlobs.forEach((blob, i) => {
        photoStore.put({ localId: `${localId}_photo_${i}`, updateLocalId: localId, blob, index: i });
      });
    }

    tx.oncomplete = () => resolve(item);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getQueue() {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function getPendingQueue() {
  const queue = await getQueue();
  return queue.filter(item => item.status === 'PENDING' || item.status === 'FAILED');
}

export async function getPhotosForUpdate(localId) {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(PHOTO_STORE, 'readonly');
    const store = tx.objectStore(PHOTO_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const all = req.result || [];
      resolve(all.filter(p => p.updateLocalId === localId).sort((a, b) => a.index - b.index));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function markSynced(localId) {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction([STORE_NAME, PHOTO_STORE], 'readwrite');
    tx.objectStore(STORE_NAME).delete(localId);
    // Clean up photos
    const photoStore = tx.objectStore(PHOTO_STORE);
    const req = photoStore.getAll();
    req.onsuccess = () => {
      const toDelete = (req.result || []).filter(p => p.updateLocalId === localId);
      toDelete.forEach(p => photoStore.delete(p.localId));
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function updateRetryInfo(localId, retryCount, error) {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(localId);
    getReq.onsuccess = () => {
      const item = getReq.result;
      if (item) {
        item.retryCount = retryCount;
        item.lastError = error;
        item.status = retryCount >= 5 ? 'FAILED' : 'PENDING';
        item.updatedAt = new Date().toISOString();
        store.put(item);
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearSyncedItems() {
  const database = await openDB();
  const queue = await getQueue();
  const synced = queue.filter(i => i.status === 'SYNCED');
  return new Promise((resolve, reject) => {
    const tx = database.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    synced.forEach(item => store.delete(item.localId));
    tx.oncomplete = () => resolve(synced.length);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getQueueCount() {
  const pending = await getPendingQueue();
  return pending.length;
}
