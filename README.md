# 3Next Server

## RC3 · dữ liệu riêng theo bản cài

Ứng dụng Android RC3 gọi `/v2/tasks` và `/v2/captures` qua HTTPS. Mỗi bản cài tạo một khóa ngẫu nhiên 32 byte và dùng chung với widget trên máy. Máy chủ chỉ lưu mã băm để phân vùng dữ liệu. Trong Swagger (`/api`), dùng Authorize với một khóa kiểm thử gồm 64 ký tự hex ngẫu nhiên. Không dùng khóa từ điện thoại hoặc ghi khóa vào nhật ký.

- Phiên bản cũ không còn đồng bộ. Gỡ app hoặc xóa dữ liệu sẽ làm mất quyền truy cập danh sách của bản cài cũ. Chưa hỗ trợ khôi phục tài khoản hay đồng bộ giữa các máy.
- Phục vụ một tiến trình, một instance. Lưu việc trong `tasks-v2.json` dưới `DATA_DIR` (mặc định `/home/data` trên Azure App Service). Giữ riêng `tasks.json` cũ vì không thể xác định chủ sở hữu. Không công khai hoặc tự chuyển các việc cũ. Bản nháp chỉ ở bộ nhớ. Nếu không có thư mục dữ liệu thì khởi động lại sẽ mất dữ liệu.
- GitHub Actions triển khai nhánh main lên Azure App Service. Sau khi triển khai, kiểm tra `/healthz` có `apiVersion: 2`, danh sách riêng giữa hai phiên và API từ chối yêu cầu không có khóa. Tránh khôi phục RC2 vì sẽ mở lại kho dữ liệu chung.

## Giới hạn sử dụng

- Mỗi địa chỉ IP gọi `/v2` tối đa 300 lần một phút (đổi bằng `RATE_LIMIT_PER_MINUTE`), vượt quá trả 429.
- Mỗi bản cài lưu tối đa 2000 việc và 20 ghi chú đang tách.
- Nếu `tasks-v2.json` bị hỏng, server đổi tên thành `tasks-v2.json.corrupt-<thời điểm>` rồi chạy với kho trống, để còn khôi phục được.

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
