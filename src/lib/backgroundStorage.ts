import { useScheduleStore } from '@/lib/store/useScheduleStore';

export type CustomBgType = 'default' | 'image' | 'gif' | 'video';

export interface CustomBackgroundConfig {
  type: CustomBgType;
  url: string;
  overlayOpacity: number;
  isLocalFile?: boolean;
  fileName?: string;
  cloudDataUrl?: string;
}

const DB_NAME = 'krs-scheduler-bg-db';
const STORE_NAME = 'backgrounds';

function openBgDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function getActiveBgOwnerKey(): string {
  if (typeof window === 'undefined') return 'guest';
  return localStorage.getItem('krs-active-user-id') || 'guest';
}

export async function saveLocalBgBlob(ownerKey: string, blob: Blob): Promise<void> {
  const db = await openBgDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, `bg-blob-${ownerKey}`);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadLocalBgBlob(ownerKey: string): Promise<Blob | null> {
  const db = await openBgDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(`bg-blob-${ownerKey}`);
    req.onsuccess = () => resolve((req.result as Blob) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteLocalBgBlob(ownerKey: string): Promise<void> {
  const db = await openBgDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(`bg-blob-${ownerKey}`);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function detectMediaTypeFromUrl(url: string, mime?: string): CustomBgType {
  if (mime) {
    if (mime.startsWith('video/')) return 'video';
    if (mime === 'image/gif') return 'gif';
    if (mime.startsWith('image/')) return 'image';
  }
  const clean = url.split('?')[0].toLowerCase();
  if (clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.mov') || clean.endsWith('.ogg')) {
    return 'video';
  }
  if (clean.endsWith('.gif')) {
    return 'gif';
  }
  return 'image';
}

export function getSavedBgMeta(ownerKey: string): CustomBackgroundConfig {
  if (typeof window === 'undefined') {
    return { type: 'default', url: '/images/bg-default.jpg', overlayOpacity: 0.15 };
  }

  // 1. Prioritaskan konfigurasi background yang tersimpan di profil akun (useScheduleStore / Supabase)
  const storeBg = useScheduleStore.getState().profile?.background;
  if (ownerKey !== 'guest' && storeBg && storeBg.type) {
    return storeBg;
  }

  // 2. Fallback ke cache metadata per akun di localStorage
  try {
    const raw = localStorage.getItem(`krs-bg-meta-${ownerKey}`);
    if (raw) {
      return JSON.parse(raw) as CustomBackgroundConfig;
    }
  } catch {
    // ignore
  }

  return { type: 'default', url: '/images/bg-default.jpg', overlayOpacity: 0.15 };
}

export function saveBgMeta(ownerKey: string, config: CustomBackgroundConfig): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`krs-bg-meta-${ownerKey}`, JSON.stringify(config));

  // Simpan ke Zustand store agar otomatis tersinkron ke Supabase user_schedules per akun
  if (ownerKey !== 'guest') {
    useScheduleStore.getState().updateProfile({ background: config });
  }

  window.dispatchEvent(new CustomEvent('krs-bg-updated'));
}