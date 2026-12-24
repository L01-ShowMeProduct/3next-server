# AI Assistance

Khai báo việc dùng AI trong dự án 3Next (CO3043, lớp L01). Nội dung khớp với chương 9 của báo cáo và áp dụng cho cả hai kho `3next` và `3next-server`.

## Mức độ

| Mức | Mô tả |
|---|---|
| L0 | Sinh viên tự thực hiện, không dùng AI |
| L1 | AI góp ý, giải thích, rà soát hoặc hỗ trợ gỡ lỗi; sinh viên làm phần chính |
| L2 | AI tạo một phần công việc ban đầu; sinh viên đóng góp đáng kể qua phát triển, chỉnh sửa, tích hợp và xác minh |
| L3 | AI tạo phần lớn công việc; sinh viên đóng góp còn hạn chế |

## Bảng khai báo

| Hạng mục | Công cụ và mức | Đóng góp của AI | Đóng góp và xác minh của sinh viên | Phụ trách |
|---|---|---|---|---|
| Giao diện ứng dụng Flutter (các màn hình, điều hướng) | Claude, ChatGPT; L1 | Góp ý, giải thích và hỗ trợ sửa lỗi giao diện | Tự dựng và chỉnh màn hình theo thiết kế Figma; kiểm thử giao diện và khả năng tiếp cận, chạy thử trên máy ảo | Khoa |
| Kết nối API, lưu cục bộ và hàng đợi khi mất mạng | Claude, ChatGPT; L2 | Gợi ý và dựng mã gọi API, lưu cục bộ, hàng đợi; hỗ trợ gỡ lỗi | Tích hợp với backend, sửa mã; kiểm thử lưu cục bộ và hàng đợi, thử tắt, bật mạng trên máy ảo | Quân |
| Mã Android gốc: nhận dạng giọng nói, widget Top 3, thông báo nhắc việc | Claude, ChatGPT; L2 | Dựng bản đầu widget Top 3 (Claude viết bản widget thử trong `android-widget/`); dựng và hỗ trợ sửa mã giọng nói, thông báo | Tích hợp với Flutter, chỉnh sửa; thử widget, thông báo và bản release trên máy ảo Android 13 | Khoa |
| Backend: API Tasks và Captures, lưu bền bằng tệp JSON | Gemini, ChatGPT (Chính); ChatGPT, Claude (Thành); L1 | Giải thích, góp ý và hỗ trợ sửa lỗi; Claude viết bản backend NestJS ban đầu, sau đó nhóm thay bằng bản của nhóm | Viết mã API và lưu tệp, cấu hình, triển khai; chạy kiểm thử backend, kiểm tra dữ liệu còn sau khi khởi động lại | Chính, Thành |
| Bộ tách việc tiếng Việt theo quy tắc và tích hợp Gemini | Claude, ChatGPT; L2 | Gợi ý và dựng quy tắc tách câu, nhận ngày giờ; hỗ trợ sửa lỗi | Bổ sung quy tắc, kiểm tra bằng kiểm thử parser và bộ 30 câu tiếng Việt | Quân |
| Xếp hạng Top 3 và lý do xếp hạng | Claude, ChatGPT; L1 | Góp ý công thức, hỗ trợ gỡ lỗi | Chọn tiêu chí và viết hàm xếp hạng; chạy kiểm thử và đối chiếu thứ tự Top 3 trên ứng dụng | Quân |
| Cách ly dữ liệu theo bản cài (khóa riêng, API `/v2`) | Gemini, ChatGPT; L2 | Đề xuất và dựng một phần mã tạo khóa, phân vùng dữ liệu | Tích hợp ở ứng dụng và máy chủ; kiểm thử cách ly, thử hai khóa trên Azure | Chính |
| Giám sát lỗi (Sentry), CI và triển khai lên Azure | Claude, ChatGPT, Gemini; L1 | Giải thích cách cấu hình, hỗ trợ gỡ lỗi | Tự cấu hình; kiểm tra bằng sự kiện thử trên Sentry, kết quả CI và máy chủ đang chạy | Quân, Chính |
| Kiến trúc hệ thống và lựa chọn công nghệ | ChatGPT, Claude; L1 | Góp ý phương án và giải thích ưu, nhược điểm | Nhóm tự phân tích, đánh giá và quyết định | Thành |
| Thiết kế Figma và prototype | Claude; L1 | Rà soát số liệu trong file Figma (component, độ tương phản, vùng bấm) và nhận xét | Tự thiết kế giao diện, design system, prototype; tự chỉnh sửa | Thành |
| Kiểm thử tự động và thủ công, kiểm tra trên Android 13 | Claude, ChatGPT; L1 (kiểm thử tự động), L0 (thử thủ công) | Góp ý trường hợp kiểm thử, hỗ trợ sửa kiểm thử lỗi | Viết và chạy kiểm thử; tự thực hiện kịch bản thủ công trên Android 13 | Quân, Khoa |
| Làm việc với người thử và phân tích phản hồi | Claude Code; L2 (phân tích và soạn kết quả); L0 (thu thập phản hồi) | Tổng hợp bảng vấn đề từ phản hồi, tính điểm trung bình và phân bố từ tệp trả lời, soạn chương đánh giá | Tự tìm người thử, gửi bảng hỏi, thu và loại phiếu không hợp lệ, đối chiếu số liệu với tệp trả lời gốc, quyết định các cải tiến | Quân, Chính |
| Soạn báo cáo | Claude Code, Gemini; L2 | Soạn bản nháp phần lớn các chương, viết lại theo góp ý, biên dịch và kiểm tra tham chiếu, liên kết, số liệu | Cung cấp số liệu và quyết định nội dung, chỉnh sửa, đối chiếu với sản phẩm và mã nguồn; chương 3 do Khoa, chương 4 và 5 do Thành soạn | Quân, Chính, Khoa, Thành |
| Landing page | Claude Code, Gemini; L2 | Soạn nội dung phần tải về, hướng dẫn cài đặt, ảnh chụp và nút góp ý; viết mã HTML và CSS cho phần này | Dựng trang gốc, chỉnh sửa, rà soát nội dung, liên kết và cập nhật bản phát hành | Chính, Quân |
| Poster A0 | Claude Code; L3 | Thiết kế bố cục, chọn phông và màu, viết mã LaTeX và biên dịch ra PDF khổ A0 | Yêu cầu và duyệt thiết kế, chọn nội dung và ảnh, kiểm tra thông tin, mã QR và liên kết | Quân |
| Sửa lỗi sau RC4: nhận giờ, giới hạn lượt gọi, lỗi đọc và ghi tệp, hàng đợi ngoại tuyến, tùy chọn Gemini, kèm kiểm thử | Claude Code; L3 | Tìm lỗi, viết mã sửa và bài kiểm thử, chạy kiểm thử, đẩy mã và kiểm tra bản triển khai | Yêu cầu sửa lỗi và quyết định đưa lên repo; việc chạy kiểm thử và thử trên máy chủ do Claude Code thực hiện | Quân |
| Rà soát và chỉnh sửa báo cáo sau RC4 | Claude Code; L2 | Đối chiếu báo cáo với đề; sửa số liệu, thứ tự chương, trạng thái tính năng; viết đoạn mô tả thay đổi sau RC4 và phần khai báo cho đợt này | Yêu cầu rà soát và sửa | Quân |

## Tệp và mô-đun liên quan

Đường dẫn tính từ gốc kho `3next`. Trong kho `3next-server`, nội dung của `backend/` nằm ở thư mục gốc.

| Hạng mục | Tệp hoặc mô-đun |
|---|---|
| Giao diện ứng dụng Flutter | `mobile/lib/main.dart`, `mobile/lib/screens/`, `mobile/lib/widgets/design.dart`, `mobile/lib/models/` |
| Kết nối API, lưu cục bộ, hàng đợi | `mobile/lib/services/capture_api.dart`, `mobile/lib/services/offline_store.dart` |
| Android gốc: giọng nói, widget, thông báo | `mobile/android/app/src/main/`, `mobile/lib/services/widget_bridge.dart`, `mobile/lib/services/reminder_service.dart`, `mobile/lib/services/reminder_planner.dart`, `android-widget/` |
| Backend: API Tasks và Captures, lưu tệp JSON | `backend/src/tasks/`, `backend/src/captures/`, `backend/src/shared/json-store.ts` |
| Bộ tách việc tiếng Việt và Gemini | `backend/src/shared/parse-local.ts`, `backend/src/captures/captures.service.ts` |
| Xếp hạng Top 3 và lý do | `backend/src/tasks/tasks.service.ts` |
| Cách ly dữ liệu theo bản cài | `backend/src/shared/installation.ts`, `mobile/android/app/src/main/kotlin/com/showmeproduct/mobile/Installation.kt` |
| Sentry, CI, triển khai | `mobile/lib/main.dart`, `.github/workflows/ci.yml`, `render.yaml`, `backend/Dockerfile`; kho `3next-server`: `.github/workflows/main_threenext-server.yml` |
| Kiểm thử | `backend/test/`, `mobile/test/`, `android-widget/app/src/test/` |
| Sửa lỗi sau RC4 | `backend/src/shared/` (`parse-local.ts`, `json-store.ts`, `installation.ts`, `rate-limit.ts`), `backend/src/setup.ts`, `backend/src/tasks/tasks.service.ts`, `backend/src/captures/captures.service.ts`, `backend/test/`, `mobile/lib/services/capture_api.dart`, `mobile/lib/services/offline_store.dart` |
| Báo cáo, landing page, poster | `report/`, `docs/`, `poster/` |

## Nội dung nhóm tự làm, không dùng AI

- Các quyết định sản phẩm.
- Thiết kế giao diện, design system và prototype trên Figma (AI chỉ rà soát, không thiết kế).
- Dữ liệu người dùng: khảo sát và phỏng vấn từ sinh viên thật, dùng thử và phản hồi của người ngoài nhóm. AI không tạo dữ liệu người dùng.
- Kiểm thử thủ công trên ứng dụng.

## Cách nhóm kiểm tra và chịu trách nhiệm

Phần có AI hỗ trợ được kiểm tra bằng kiểm thử tự động của backend và ứng dụng, chạy thử trên máy ảo Android 13, kiểm tra máy chủ đang chạy trên Azure và phản hồi của người dùng thử. Thành viên phụ trách ở bảng trên chịu trách nhiệm đọc, kiểm tra và giải thích được phần của mình.

## Giai đoạn trước (Bài tập lớn 1 và 2)

Xem trang [AI Usage](https://github.com/L01-ShowMeProduct/3next/wiki/AI-Usage) trên wiki.
