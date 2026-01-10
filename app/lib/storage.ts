
/**
 * Simple Promise-based wrapper for IndexedDB
 * used for storing large datasets (documents, search cache) that don't fit in localStorage.
 */

const DB_NAME = 'DocuHuntDB';
const DB_VERSION = 1;
const STORES = {
    DOCUMENTS: 'documents', // Cache full document content/blobs
    SEARCH_CACHE: 'search_cache', // Cache search results
    IMAGES: 'image_cache' // Cache cover images
};

export class OfflineStorage {
    private dbPromise: Promise<IDBDatabase> | null = null;

    constructor() {
        if (typeof window !== 'undefined') {
            this.dbPromise = this.openDB();
        }
    }

    private openDB(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = (event) => reject('IndexedDB error: ' + (event.target as any).error);

            request.onsuccess = (event) => resolve((event.target as IDBOpenDBRequest).result);

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;

                if (!db.objectStoreNames.contains(STORES.DOCUMENTS)) {
                    db.createObjectStore(STORES.DOCUMENTS, { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains(STORES.SEARCH_CACHE)) {
                    db.createObjectStore(STORES.SEARCH_CACHE, { keyPath: 'query' });
                }
                if (!db.objectStoreNames.contains(STORES.IMAGES)) {
                    db.createObjectStore(STORES.IMAGES, { keyPath: 'url' });
                }
            };
        });
    }

    public async saveDocument(doc: any): Promise<void> {
        return this.put(STORES.DOCUMENTS, doc);
    }

    public async getDocument(id: string): Promise<any> {
        return this.get(STORES.DOCUMENTS, id);
    }

    public async saveSearch(query: string, results: any[]): Promise<void> {
        const item = {
            query,
            results,
            timestamp: Date.now()
        };
        return this.put(STORES.SEARCH_CACHE, item);
    }

    public async getSearch(query: string): Promise<any[] | null> {
        const item = await this.get(STORES.SEARCH_CACHE, query);
        if (!item) return null;

        // Cache expiry (e.g., 24 hours)
        if (Date.now() - item.timestamp > 24 * 60 * 60 * 1000) {
            await this.delete(STORES.SEARCH_CACHE, query);
            return null;
        }

        return item.results;
    }

    // Generic helpers
    private async put(storeName: string, value: any): Promise<void> {
        const db = await this.dbPromise;
        if (!db) return;
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(value);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    private async get(storeName: string, key: any): Promise<any> {
        const db = await this.dbPromise;
        if (!db) return null;
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    private async delete(storeName: string, key: any): Promise<void> {
        const db = await this.dbPromise;
        if (!db) return;
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
}

export const offlineStorage = new OfflineStorage();
