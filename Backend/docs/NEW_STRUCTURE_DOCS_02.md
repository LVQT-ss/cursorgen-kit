Em xin giải thích ngắn gọn về quy trình làm việc mới "Senior Standard" mà chúng ta vừa thiết lập.

🌟 SỰ KHÁC BIỆT CHÍNH:
Cũ (Messy): Nghĩ ra tính năng -> Code ngay -> Thử -> Lỗi -> Sửa.
Mới (Structured): Context -> Plan -> Code -> Verify.
🔄 NEW WORKFLOW (Quy trình 4 Bước):
Bước 1: Context Loading (Đọc Specs Gốc)
Khi bắt đầu: AI sẽ không lao vào code ngay.
Hành động: Em sẽ đọc dailyacc247/specs và ENGINEERING_ROADMAP.md để hiểu "Luật chơi" và "Tình hình dự án" trước.
Anh chỉ cần nói: "Làm tính năng ABC đi".
Bước 2: Planning (Lập Plan)
Với tính năng nhỏ: Em tự làm luôn.
Với tính năng lớn: Em sẽ tạo file [Feature]_PLAN.md trong folder active-missions/, liệt kê:
Sửa file nào?
Ảnh hưởng gì đến DB/API cũ?
Test như thế nào?
Mục đích: Tránh việc sửa feature này làm hỏng feature kia.
Bước 3: Execution (Code theo chuẩn)
Backend: Tuân thủ Backend/docs_02/standards/TECH_RULES.md (NestJS, Prisma, Rate Limit).
Frontend: Tuân thủ Frontend/docs_02/workflow/AGENT_PROTOCOL.md (Mock UI trước -> Ghép Logic sau).
Bước 4: Verification (Kiểm thử nghiêm ngặt)
Không chỉ là "npm run dev" xem thử.
Em sẽ chạy E2E Test (theo file TESTING_STRATEGY.md) cho các luồng quan trọng (Tiền nong, User Data).
🚀 Tóm lại, anh chỉ cần thay đổi 1 thói quen:
Trước khi code, hãy yêu cầu em "Check Specs trước đi" (hoặc em sẽ tự động làm). Điều này giúp project bền vững, càng to càng dễ quản lý thay vì càng to càng nát.

Anh thấy quy trình này OK chứ? Nếu OK, em sẽ bắt tay vào việc đầu tiên: Refactor ProductCard theo đúng chuẩn mới để làm mẫu nhé?

