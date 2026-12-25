/**
 * Where uploaded files live. On Workers it is a private R2 bucket (binding DOCUMENTS); the database keeps only the key.
 * A runtime with no store refuses uploads and downloads with files_unavailable.
 */
export interface StoredFile {
  bytes: ArrayBuffer;
  contentType: string;
}

export interface FileStore {
  put(key: string, bytes: ArrayBuffer, contentType: string): Promise<void>;
  get(key: string): Promise<StoredFile | null>;
  delete(key: string): Promise<void>;
}

/** The part of an R2 binding this uses. */
export interface R2Like {
  put(key: string, value: ArrayBuffer, options: { httpMetadata: { contentType: string } }): Promise<unknown>;
  get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer>; httpMetadata?: { contentType?: string } } | null>;
  delete(key: string): Promise<void>;
}

export const r2FileStore = (bucket: R2Like): FileStore => ({
  put: async (key, bytes, contentType) => {
    await bucket.put(key, bytes, { httpMetadata: { contentType } });
  },
  get: async (key) => {
    const o = await bucket.get(key);
    return o && { bytes: await o.arrayBuffer(), contentType: o.httpMetadata?.contentType ?? 'application/octet-stream' };
  },
  delete: (key) => bucket.delete(key),
});

/** What the sender named the file, without any folder part or control characters. */
export const cleanName = (raw: unknown): string | null => {
  if (typeof raw !== 'string') return null;
  const base = raw.split(/[\\/]/).pop() ?? '';
  const name = [...base]
    .filter((ch) => ch.charCodeAt(0) > 0x1f && ch.charCodeAt(0) !== 0x7f)
    .join('')
    .trim()
    .slice(0, 120);
  return name || null;
};

/** The largest upload, of any kind. */
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
export const MAX_LOGO_BYTES = 1024 * 1024;
/** A cover is a wide picture, so it may be larger than a logo. */
export const MAX_COVER_BYTES = 2 * 1024 * 1024;
/** A person's own photo: PNG, JPEG or WebP, up to 2 MB. */
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

/** A logo is a PNG, JPEG or WebP picture (never SVG, which can carry script), read from the first bytes. */
export function sniffLogo(bytes: Uint8Array): { contentType: string; extension: string } | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0xff, 0xd8, 0xff)) return { contentType: 'image/jpeg', extension: 'jpg' };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { contentType: 'image/png', extension: 'png' };
  if (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50)
    return { contentType: 'image/webp', extension: 'webp' };
  return null;
}

/** Where these letters start in the file, or -1. `wide` looks for them the way old Word files write names, two bytes a letter. */
function find(bytes: Uint8Array, text: string, wide = false): number {
  const want = [...text].flatMap((ch) => (wide ? [ch.charCodeAt(0), 0] : [ch.charCodeAt(0)]));
  for (let at = bytes.indexOf(want[0]!); at !== -1; at = bytes.indexOf(want[0]!, at + 1)) {
    if (want.every((b, i) => bytes[at + i] === b)) return at;
  }
  return -1;
}

/**
 * A CV: a PDF, a Word file or a picture, told from the whole file. A .docx is a ZIP and a .doc shares its first bytes with
 * Excel files and installers, so both must also hold a Word document inside.
 */
export function sniffCv(bytes: Uint8Array): { contentType: string; extension: string } | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0x50, 0x4b, 0x03, 0x04) && find(bytes, 'word/document') !== -1)
    return { contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', extension: 'docx' };
  if (starts(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1) && find(bytes, 'WordDocument', true) !== -1)
    return { contentType: 'application/msword', extension: 'doc' };
  // Some programs write a line or two before the PDF starts; readers accept it in the first kilobyte.
  if (find(bytes.subarray(0, 1024), '%PDF-') !== -1) return { contentType: 'application/pdf', extension: 'pdf' };
  return sniffDocument(bytes);
}

/** The type is read from the file's first bytes: the name and the declared type are the sender's word. */
export function sniffDocument(bytes: Uint8Array): { contentType: string; extension: string } | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return { contentType: 'application/pdf', extension: 'pdf' };
  if (starts(0xff, 0xd8, 0xff)) return { contentType: 'image/jpeg', extension: 'jpg' };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { contentType: 'image/png', extension: 'png' };
  return null;
}
