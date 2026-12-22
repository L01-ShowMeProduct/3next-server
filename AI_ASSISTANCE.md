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
| Backend: API Tasks và Captures, lưu bền bằng tệp JSON | Gemini, ChatGPT (Chính); L1 **[CẦN ĐIỀN: công cụ của Thành, nếu có]** | Giải thích, góp ý và hỗ trợ sửa lỗi; Claude viết bản backend NestJS ban đầu, sau đó nhóm thay bằng bản của nhóm | Viết mã API và lưu tệp, cấu hình, triển khai; chạy kiểm thử backend, kiểm tra dữ liệu còn sau khi khởi động lại | Chính, Thành |
| Bộ tách việc tiếng Việt theo quy tắc và tích hợp Gemini | Claude, ChatGPT; L2 | Gợi ý và dựng quy tắc tách câu, nhận ngày giờ; hỗ trợ sửa lỗi | Bổ sung quy tắc, kiểm tra bằng kiểm thử parser và bộ 30 câu tiếng Việt | Quân |
| Xếp hạng Top 3 và lý do xếp hạng | Claude, ChatGPT; L1 | Góp ý công thức, hỗ trợ gỡ lỗi | Chọn tiêu chí và viết hàm xếp hạng; chạy kiểm thử và đối chiếu thứ tự Top 3 trên ứng dụng | Quân |
| Cách ly dữ liệu theo bản cài (khóa riêng, API `/v2`) | Gemini, ChatGPT; L2 | Đề xuất và dựng một phần mã tạo khóa, phân vùng dữ liệu | Tích hợp ở ứng dụng và máy chủ; kiểm thử cách ly, thử hai khóa trên Azure | Chính |
| Giám sát lỗi (Sentry), CI và triển khai lên Azure | Claude, ChatGPT, Gemini; L1 | Giải thích cách cấu hình, hỗ trợ gỡ lỗi | Tự cấu hình; kiểm tra bằng sự kiện thử trên Sentry, kết quả CI và máy chủ đang chạy | Quân, Chính |
| Kiến trúc hệ thống và lựa chọn công nghệ | L0 | Không dùng | Nhóm tự phân tích và quyết định | Thành |
| Thiết kế Figma và prototype | Claude; L1 | Rà soát số liệu trong file Figma (component, độ tương phản, vùng bấm) và nhận xét | Tự thiết kế giao diện, design system, prototype; tự chỉnh sửa | Thành |
| Kiểm thử tự động và thủ công, kiểm tra trên Android 13 | Claude, ChatGPT; L1 (kiểm thử tự động), L0 (thử thủ công) | Góp ý trường hợp kiểm thử, hỗ trợ sửa kiểm thử lỗi | Viết và chạy kiểm thử; tự thực hiện kịch bản thủ công trên Android 13 | Quân, Khoa |
| Làm việc với người thử và phân tích phản hồi | L0 | Không dùng | Tự tìm người thử, ghi nhận và phân loại phản hồi | Chính |

## Nội dung nhóm tự làm, không dùng AI

- Kiến trúc hệ thống, lựa chọn công nghệ và các quyết định sản phẩm.
- Thiết kế giao diện, design system và prototype trên Figma (AI chỉ rà soát, không thiết kế).
- Dữ liệu người dùng: khảo sát và phỏng vấn từ sinh viên thật, dùng thử và phản hồi của người ngoài nhóm. AI không tạo dữ liệu người dùng.
- Kiểm thử thủ công trên ứng dụng.

## Cách nhóm kiểm tra và chịu trách nhiệm

Phần có AI hỗ trợ được kiểm tra bằng kiểm thử tự động của backend và ứng dụng, chạy thử trên máy ảo Android 13, kiểm tra máy chủ đang chạy trên Azure và phản hồi của người dùng thử. Thành viên phụ trách ở bảng trên chịu trách nhiệm đọc, kiểm tra và giải thích được phần của mình.

## Giai đoạn trước (Bài tập lớn 1 và 2)

Xem trang [AI Usage](https://github.com/L01-ShowMeProduct/3next/wiki/AI-Usage) trên wiki.
