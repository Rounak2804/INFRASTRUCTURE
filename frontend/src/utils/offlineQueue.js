const QUEUE_STORAGE_KEY = 'infrasight_offline_updates_queue';
const HISTORY_STORAGE_KEY = 'infrasight_field_updates_history';

function readStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent('infrasight-storage-updated', { detail: { key } }));
}

export function getOfflineQueue() {
  return readStorage(QUEUE_STORAGE_KEY);
}

export function saveToOfflineQueue(updateData) {
  const queue = getOfflineQueue();
  const newItem = {
    id: `OFF-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    data: updateData,
    savedAt: new Date().toISOString(),
    status: 'PENDING_SYNC'
  };
  writeStorage(QUEUE_STORAGE_KEY, [...queue, newItem]);
  return newItem;
}

export function removeOfflineItem(id) {
  writeStorage(QUEUE_STORAGE_KEY, getOfflineQueue().filter(item => item.id !== id));
}

export function clearOfflineQueue() {
  writeStorage(QUEUE_STORAGE_KEY, []);
}

export function getFieldUpdateHistory() {
  return readStorage(HISTORY_STORAGE_KEY);
}

export function saveFieldUpdateHistory(updateData, result = null, source = 'LIVE') {
  const history = getFieldUpdateHistory();
  const entry = {
    id: result?.update_id || `LOCAL-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    data: updateData,
    result,
    source,
    savedAt: new Date().toISOString()
  };
  writeStorage(HISTORY_STORAGE_KEY, [entry, ...history].slice(0, 100));
  return entry;
}
