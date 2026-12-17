let db = null;
const DB_NAME = 'p2p-files';
const DB_VERSION = 1;

const initDB = () => new Promise((resolve, reject) => {
    if (db) return resolve(db);
    if (typeof indexedDB === 'undefined') {
        return reject(new Error('IndexedDB is not available in this browser.'));
    }
    // Open the existing database instead of deleting it on every page load.
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error || new Error('Could not open local file database.'));
    request.onblocked = () => reject(new Error('The local file database is blocked by another tab.'));
    request.onupgradeneeded = event => {
        const database = event.target.result;
        if (!database.objectStoreNames.contains('files')) {
            database.createObjectStore('files', { keyPath: 'name' });
        }
    };
    request.onsuccess = () => {
        db = request.result;
        db.onversionchange = () => {
            db.close();
            db = null;
        };
        resolve(db);
    };
});

const getDatabase = async () => db || initDB();

export const saveToLocalStorage = async (file, content) => {
    const database = await getDatabase();
    const fileData = {
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        content,
        timestamp: Date.now()
    };
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['files'], 'readwrite');
        transaction.objectStore('files').put(fileData);
        transaction.oncomplete = () => resolve(fileData);
        transaction.onerror = () => reject(transaction.error || new Error('Could not save file.'));
        transaction.onabort = () => reject(transaction.error || new Error('File save was cancelled.'));
    });
};

export const getLocalFiles = async () => {
    try {
        const database = await getDatabase();
        return await new Promise((resolve, reject) => {
            const request = database.transaction(['files'], 'readonly').objectStore('files').getAll();
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error || new Error('Could not read local files.'));
        });
    } catch (error) {
        console.error('Error getting local files:', error);
        return [];
    }
};

export const deleteFile = async fileName => {
    const database = await getDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['files'], 'readwrite');
        transaction.objectStore('files').delete(fileName);
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error || new Error('Could not delete file.'));
        transaction.onabort = () => reject(transaction.error || new Error('File deletion was cancelled.'));
    });
};
