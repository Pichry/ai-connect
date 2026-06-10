// Minimal local type shims for `multer` so we don't depend on @types/multer
// (the npm registry is unreachable in this environment). Covers only what the
// uploads module uses: diskStorage + the uploaded-file shape.
declare namespace Express {
  namespace Multer {
    interface File {
      fieldname: string;
      originalname: string;
      encoding: string;
      mimetype: string;
      size: number;
      destination: string;
      filename: string;
      path: string;
      buffer: Buffer;
    }
  }
}

declare module 'multer' {
  type StorageCb = (error: Error | null, value: string) => void;
  interface DiskStorageOptions {
    destination?:
      | string
      | ((req: unknown, file: Express.Multer.File, cb: StorageCb) => void);
    filename?: (req: unknown, file: Express.Multer.File, cb: StorageCb) => void;
  }
  export function diskStorage(options: DiskStorageOptions): unknown;
}
