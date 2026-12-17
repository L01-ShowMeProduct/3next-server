import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

/**
 * Lưu một danh sách ra file JSON để dữ liệu còn lại sau khi máy chủ khởi động lại.
 * Không có thư mục dữ liệu thì chỉ giữ trong bộ nhớ, như trước đây.
 */
export class JsonFileStore<T> {
  constructor(private readonly file: string | null) {}

  /** Thư mục lấy từ DATA_DIR. Trên Azure App Service (Linux) mặc định là /home/data, nơi dữ liệu được giữ lại. */
  static fromEnv<T>(name: string): JsonFileStore<T> {
    const dir =
      process.env.DATA_DIR ||
      (process.env.WEBSITE_SITE_NAME ? '/home/data' : undefined);
    return new JsonFileStore<T>(dir ? join(dir, name) : null);
  }

  load(): T[] {
    if (!this.file) return [];
    try {
      const data = JSON.parse(readFileSync(this.file, 'utf8'));
      return Array.isArray(data) ? (data as T[]) : [];
    } catch {
      return [];
    }
  }

  /** Ghi ra file tạm rồi đổi tên, để file đang dùng không bao giờ bị ghi dở. */
  save(items: T[]): void {
    if (!this.file) return;
    try {
      mkdirSync(dirname(this.file), { recursive: true });
      const tmp = `${this.file}.tmp`;
      writeFileSync(tmp, JSON.stringify(items));
      renameSync(tmp, this.file);
    } catch (error) {
      console.error('Không lưu được dữ liệu:', error);
    }
  }
}
