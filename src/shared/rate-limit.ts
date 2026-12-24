import type { NextFunction, Request, Response } from 'express';

const WINDOW_MS = 60_000;

/**
 * Giới hạn số yêu cầu mỗi phút theo địa chỉ IP, đếm trong bộ nhớ (chỉ chạy một instance).
 * Đổi bằng RATE_LIMIT_PER_MINUTE. Mặc định đủ rộng cho nhiều người dùng chung một mạng.
 */
export function rateLimit() {
  const limit = Number(process.env.RATE_LIMIT_PER_MINUTE) || 300;
  // Chỉ tin X-Forwarded-For khi biết chắc có proxy của nền tảng đứng trước.
  const behindProxy = Boolean(process.env.WEBSITE_SITE_NAME || process.env.RENDER);
  const hits = new Map<string, number>();
  let resetAt = Date.now() + WINDOW_MS;

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (now >= resetAt) {
      hits.clear();
      resetAt = now + WINDOW_MS;
    }
    // Proxy nối địa chỉ thật vào cuối; Azure còn kèm theo cổng.
    const forwarded = behindProxy
      ? String(req.headers['x-forwarded-for'] ?? '').split(',').pop()!.trim().replace(/^(\d+\.\d+\.\d+\.\d+):\d+$|^\[(.+)\]:\d+$/, '$1$2')
      : '';
    const ip = forwarded || req.socket.remoteAddress || 'unknown';
    const count = (hits.get(ip) ?? 0) + 1;
    hits.set(ip, count);
    if (count <= limit) return next();
    res.setHeader('Retry-After', String(Math.ceil((resetAt - now) / 1000)));
    res.status(429).json({ statusCode: 429, message: 'Bạn thao tác quá nhanh. Hãy thử lại sau ít phút.' });
  };
}
