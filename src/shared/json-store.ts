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
    let text: string;
    try {
      text = readFileSync(this.file, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      // Không đọc được file đang có: dừng lại, nếu chạy tiếp thì lần lưu sau sẽ ghi đè mất dữ liệu.
      throw error;
    }
    try {
      const data = JSON.parse(text);
      if (Array.isArray(data)) return data as T[];
    } catch {
      // Xử lý chung với trường hợp sai định dạng ở dưới.
    }
    // Giữ lại file hỏng để còn khôi phục được.
    const backup = `${this.file}.corrupt-${Date.now()}`;
    renameSync(this.file, backup);
    console.error(`File dữ liệu bị hỏng, đã chuyển sang ${backup}`);
    return [];
  }

  /** Ghi ra file tạm rồi đổi tên, để file đang dùng không bao giờ bị ghi dở. Ghi lỗi thì ném ra cho nơi gọi. */
  save(items: T[]): void {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(items));
    renameSync(tmp, this.file);
  }
}
