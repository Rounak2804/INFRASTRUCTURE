const STORAGE_KEY = "infrasight_offline_updates_queue";

export function getOfflineQueue() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveToOfflineQueue(updateData) {
  const queue = getOfflineQueue();
  const newItem = {
    id: `OFF-${Date.now()}`,
    data: updateData,
    savedAt: new Date().toISOString(),
    status: "PENDING_SYNC"
  };
  queue.push(newItem);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  return newItem;
}

export function clearOfflineQueue() {
  localStorage.removeItem(STORAGE_KEY);
}

export function removeOfflineItem(id) {
  const queue = getOfflineQueue().filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
}
