# 3Next Server

Backend NestJS cho bản Android demo. API hỗ trợ nhập văn bản, tách việc tiếng Việt theo quy tắc, lưu bản nháp đã chỉnh sửa và xếp hạng Top 3. Task được lưu ra file `tasks.json` trong thư mục `DATA_DIR` (mặc định `/home/data` trên Azure App Service), còn ghi chú đang tách việc chỉ nằm trong bộ nhớ. Chưa có đăng nhập nên mọi người dùng chung một kho dữ liệu. Chỉ dùng dữ liệu thử vì ai có URL đều có thể truy cập API.

## Deploy lên Render

Trong Render Dashboard, chọn **New → Blueprint**, kết nối repo này, chọn nhánh `main` và áp dụng `render.yaml`. Backend nằm ở thư mục gốc repo. Blueprint dùng Node.js 22, chạy test khi build và kiểm tra `/healthz`. Chế độ tách theo quy tắc chạy ngay với `engine: local`.

Nếu tạo Web Service thủ công:

| Mục | Giá trị |
| --- | --- |
| Runtime | Node |
| Branch | `main` |
| Root Directory | Để trống |
| Build Command | `npm ci --include=dev && npm test && npm prune --omit=dev` |
| Start Command | `npm run start:prod` |
| Health Check Path | `/healthz` |

Khi Render báo Live, mở `https://TEN-DICH-VU.onrender.com/healthz` để kiểm tra. Swagger tại `/api`. Có thể dùng Swagger để thử `POST /captures`, `POST /captures/{id}/parse` với `{"engine":"local"}`, rồi `POST /captures/{id}/confirm`.

## Kết nối với app Android

APK cục bộ cũ trỏ về laptop. Đóng gói lại app Flutter với URL HTTPS do Render cấp:

```cmd
flutter build apk --debug --dart-define=API_BASE_URL=https://TEN-DICH-VU.onrender.com
```

Cài APK mới và thử qua 4G/5G. Đường truyền HTTPS tới Render hoạt động độc lập với USB.

## Chạy local

```sh
npm ci
npm test
npm run start:prod
```

Xem `http://localhost:3000/healthz` và `http://localhost:3000/api`.
