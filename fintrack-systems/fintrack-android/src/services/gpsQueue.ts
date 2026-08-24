export interface GpsTelemetry {
  eventId?: string;
  employeeId: string;
  campaign?: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  speedKmh?: number;
  heading?: number;
  batteryPercent?: number;
  batterySource?: 'device' | 'desktop-test';
  recordedAt: string;
}

interface QueuedTelemetry extends GpsTelemetry {
  id: string;
}

const DB_NAME = 'fintrack-mobile';
const STORE_NAME = 'gps-queue';
const DB_VERSION = 1;

const openQueue = (): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  if (!('indexedDB' in window)) {
    reject(new Error('IndexedDB is unavailable'));
    return;
  }
  const request = window.indexedDB.open(DB_NAME, DB_VERSION);
  request.onupgradeneeded = () => {
    request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error('Unable to open offline queue'));
});

const requestStore = async (mode: IDBTransactionMode) => {
  const database = await openQueue();
  return { database, store: database.transaction(STORE_NAME, mode).objectStore(STORE_NAME) };
};

export const enqueueGps = async (telemetry: GpsTelemetry): Promise<void> => {
  const { database, store } = await requestStore('readwrite');
  await new Promise<void>((resolve, reject) => {
    const eventId = telemetry.eventId || `gps-${telemetry.employeeId}-${telemetry.recordedAt}`;
    const request = store.put({ ...telemetry, eventId, id: eventId });
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Unable to queue GPS telemetry'));
  });
  database.close();
};

export const queuedGpsCount = async (): Promise<number> => {
  const { database, store } = await requestStore('readonly');
  return new Promise<number>((resolve, reject) => {
    const request = store.count();
    request.onsuccess = () => {
      database.close();
      resolve(request.result);
    };
    request.onerror = () => {
      database.close();
      reject(request.error || new Error('Unable to count GPS queue'));
    };
  });
};

export const flushGpsQueue = async (send: (telemetry: GpsTelemetry) => Promise<void>): Promise<number> => {
  const { database, store } = await requestStore('readonly');
  const entries = await new Promise<QueuedTelemetry[]>((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as QueuedTelemetry[]);
    request.onerror = () => reject(request.error || new Error('Unable to read GPS queue'));
  });
  database.close();

  let sent = 0;
  for (const entry of entries.sort((first, second) => first.recordedAt.localeCompare(second.recordedAt))) {
    try {
      await send(entry);
      const writable = await requestStore('readwrite');
      await new Promise<void>((resolve, reject) => {
        const request = writable.store.delete(entry.id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error || new Error('Unable to remove GPS telemetry'));
      });
      writable.database.close();
      sent += 1;
    } catch {
      break;
    }
  }
  return sent;
};
