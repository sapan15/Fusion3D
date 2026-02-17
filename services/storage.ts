
import { ExcelData, User } from '../types';

const DB_NAME = 'Fusion3D_Storage';
const DB_VERSION = 1;
const STORE_USERS = 'users';
const STORE_DATASETS = 'datasets';

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_USERS)) {
        db.createObjectStore(STORE_USERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_DATASETS)) {
        db.createObjectStore(STORE_DATASETS, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const saveUserDatasets = async (userId: string, datasets: ExcelData[]) => {
  const db = await initDB();
  const tx = db.transaction(STORE_DATASETS, 'readwrite');
  const store = tx.objectStore(STORE_DATASETS);
  // Store as a single document for simplicity per user
  await store.put({ id: userId, data: datasets });
};

export const getUserDatasets = async (userId: string): Promise<ExcelData[]> => {
  const db = await initDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_DATASETS, 'readonly');
    const store = tx.objectStore(STORE_DATASETS);
    const request = store.get(userId);
    request.onsuccess = () => resolve(request.result?.data || []);
    request.onerror = () => resolve([]);
  });
};

export const registerUser = async (user: User & { password?: string }) => {
  const db = await initDB();
  const tx = db.transaction(STORE_USERS, 'readwrite');
  tx.objectStore(STORE_USERS).put(user);
};

export const findUser = async (email: string): Promise<any> => {
  const db = await initDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_USERS, 'readonly');
    const store = tx.objectStore(STORE_USERS);
    const request = store.getAll();
    request.onsuccess = () => {
      const users = request.result;
      resolve(users.find((u: any) => u.email === email));
    };
  });
};
