import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import type { FileStore } from '../shared/file-store.js';

/** Private, persistent storage for the local Node development server. */
export function localFileStore(directory: string): FileStore {
  const root = resolve(directory);
  const pathFor = (key: string): string => {
    const path = resolve(root, key);
    if (!path.startsWith(root + sep)) throw new Error('invalid_storage_key');
    return path;
  };
  return {
    async put(key, bytes) {
      const path = pathFor(key);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, new Uint8Array(bytes));
    },
    async get(key) {
      try {
        const bytes = await readFile(pathFor(key));
        const contentType = ({ '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.png': 'image/png' } as Record<string, string>)[extname(key)] ?? 'application/octet-stream';
        return { bytes: Uint8Array.from(bytes).buffer, contentType };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
        throw error;
      }
    },
    async delete(key) {
      await rm(pathFor(key), { force: true });
    },
  };
}
