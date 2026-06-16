import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { config } from "../config.js";

// Storage abstraction so media can live on local disk now and S3/GCS later
// without touching call sites (phase 8/9).
export interface StorageDriver {
  save(buffer: Buffer, opts: { ext: string; contentType: string }): Promise<string>;
  read(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  publicUrl(key: string): string;
  localPath(key: string): string | null;
}

class LocalStorageDriver implements StorageDriver {
  constructor(private readonly baseDir: string, private readonly publicBaseUrl: string) {}

  private resolve(key: string): string {
    // Prevent path traversal — keys are app-generated but validate anyway.
    const safe = key.replace(/[^a-zA-Z0-9._/-]/g, "");
    return path.join(this.baseDir, safe);
  }

  async save(buffer: Buffer, opts: { ext: string; contentType: string }): Promise<string> {
    const key = `${new Date().getFullYear()}/${randomUUID()}${opts.ext}`;
    const full = this.resolve(key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, buffer);
    return key;
  }

  async read(key: string): Promise<Buffer> {
    return readFile(this.resolve(key));
  }

  async delete(key: string): Promise<void> {
    const full = this.resolve(key);
    if (existsSync(full)) await unlink(full);
  }

  publicUrl(key: string): string {
    return `${this.publicBaseUrl}/media/${key}`;
  }

  localPath(key: string): string {
    return this.resolve(key);
  }
}

let driver: StorageDriver | null = null;

export function getStorage(): StorageDriver {
  if (driver) return driver;
  // Only the local driver is implemented today; S3 falls back to local with a warning.
  if (config.storage.driver === "s3") {
    console.warn("[storage] S3 driver not yet implemented — using local storage.");
  }
  driver = new LocalStorageDriver(config.storage.dir, config.storage.publicBaseUrl);
  return driver;
}
