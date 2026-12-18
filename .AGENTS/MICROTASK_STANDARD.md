# BỘ NGUYÊN TẮC CHUNG BẤT BIẾN — PHÁT TRIỂN NHIỆM VỤ & GIAO DIỆN LUCIDTASK
**Mã tài liệu:** `STD-MICROTASK-2026-01`  
**Vị trí chuẩn (SSOT):** `.AGENTS/MICROTASK_STANDARD.md` *(đi kèm hệ thống Design Tokens tại [DESIGN.md](./DESIGN.md))*  
**Phạm vi áp dụng:** Bắt buộc áp dụng cho **mọi nhiệm vụ nghề nghiệp hiện tại và mở rộng trong tương lai** (Logistics, QA/Dữ liệu, Kế toán, Marketing, Luật, Thiết kế, Y tế...).

> **Nguyên tắc Tối cao (Anti-Dogma):**  
> Tài liệu này chỉ khóa cứng **các nguyên tắc bản chất, tiêu chuẩn thiết kế và luật quản trị giao diện bất biến** — tuyệt đối không áp đặt cơ chế hay giao diện đặc thù của một ngành lên các ngành khác.

---

## I. Ba Nguyên Tắc Bản Chất Nghề & Giá Trị Người Dùng (Product Core)

1. **Bóc vỏ kỹ thuật – Giữ đúng 1 "động từ gây ma sát nhất":**
   - Không cố mô phỏng toàn bộ chương trình đại học của một ngành. Mỗi nhiệm vụ chỉ trích xuất **1 áp lực lặp lại đặc trưng nhất của nghề** (cân đối nguồn lực khan hiếm, rà tìm sai lệch ẩn, đánh đổi yêu cầu xung đột, hoặc phân luồng ưu tiên).
   - **0 kiến thức nền:** Lược bỏ thuật ngữ hàn lâm; người mới chưa từng học ngành đó phải hiểu luật trong **< 30 giây** và thao tác được ngay.
2. **Giá trị "Loại trừ sớm" ngang với "Tìm ngành hợp":**
   - Thông điệp mở đầu (Hook) phải chạm thẳng nỗi sợ chọn sai ngành hoặc sự tò mò thực tế của học sinh THPT, không dùng ngôn từ học thuật khô khan.
   - Cuối mỗi nhiệm vụ luôn đặt **Câu hỏi quy đổi lao động ("8 tiếng mỗi ngày")** để tách bạch giữa *khả năng làm đúng bài test* và *mức độ sẵn sàng chịu đựng công việc đó dài hạn*.
3. **Đo hành vi tốn công, không đo tự thuật cảm tính:**
   - Đánh giá năng lực thông qua vết thao tác thực tế (`Telemetry`), và kiểm chứng nhu cầu mở rộng ngành nghề bằng hành vi bấm thật (`Fake Door`), không dựa vào câu hỏi tự nhận xét.

---

## II. Bốn Mảng Tiêu Chuẩn Thực Thi & Ranh Giới Cắt Bỏ (Design Pillars & Non-Goals)

| Mảng Thiết Kế | Ưu Tiên | Yêu Cầu Bắt Buộc Đạt (Must-have) | Ranh Giới Cắt Bỏ Cứng (Không Làm) |
| :--- | :---: | :--- | :--- |
| **1. Game Design** *(Luật & Nhịp)* | **#1** | 100% phi trắc nghiệm; hiểu luật **< 30 giây** (Sổ tay ngắn gọn tối đa 3 dòng, không thuật ngữ hàn lâm); có nhịp leo thang (*Vào việc → Lặp lại tăng tải → 1 Biến cố / Cạm bẫy AI rõ ràng*); màn hình tổng kết (`MissionDebrief`) cho thấy **diễn biến hậu quả đời thực**, đối soát tiêu chí minh bạch và câu hỏi phản tư *"8 tiếng/ngày"*. | Không làm XP, Level, huy hiệu (Badges), cốt truyện dài nhiều màn hay bảng xếp hạng. |
| **2. Interaction Design** *(Thao tác)* | **#2** | Thao tác trực tiếp lên đối tượng công việc (*Click-to-Act* làm chuẩn gốc, kết hợp kéo-thả ở nơi tự nhiên, mượt trên cả trackpad laptop lẫn cảm ứng điện thoại); phản hồi giới hạn tức thì khi chạm ngưỡng vật lý hoặc sai quy tắc cứng. | Không làm xếp hình vật lý phức tạp (kiểu xoay khối Tetris), không dùng cử chỉ vuốt phức tạp. |
| **3. UI / Visual Design** *(Thị giác)* | **#3** | Gọn trong **1 khung màn hình** (hạn chế tối đa cuộn trang ngoài vùng dữ liệu); dùng hình khối **2D / SVG phẳng tối giản** biểu đạt trực tiếp trạng thái công việc + icon `lucide-react`; giữ kỷ luật màu tín hiệu nghiêm ngặt: **`#ffffff`** nền sạch, **`#fa9000`** đang chọn/thao tác, **`#c31833`** báo động/sự cố (cùng đen/navy cho cấu trúc & hành động chính). | Không vẽ nhân vật hay đồ họa cầu kỳ, không làm 3D, không thêm nhiều màu trang trí ngoài bảng màu chuẩn. |
| **4. Motion Design** *(Chuyển động)* | **#4** | Chỉ dùng **CSS / Tailwind thuần** tại 3 điểm mang thông tin: (1) thanh trạng thái/tiến độ trượt mượt, (2) hiệu ứng sự cố ngay tại vật thể (rung nhẹ `200ms`, viền `#c31833` nhấp nháy), (3) tiết lộ kết quả có nhịp ở `MissionDebrief` (kèm `canvas-confetti` có sẵn khi đạt chuẩn). | Không cài thêm thư viện animation nặng (`Framer Motion`, `Lottie`, `Three.js`), không làm hiệu ứng chuyển trang rườm rà. |

---

## III. Quy Tắc Quản Trị Giao Diện 2 Tầng (UI Governance — Khóa AI Khi Mở Rộng Ngành)

### Tầng 1: Bốn Nguyên Tắc Bất Biến (Áp dụng cho mọi màn hình, không dùng con số cứng)
1. **Luật "Có dùng mới hiện" (*Decision-Only Rule*):** Mọi con số, badge, nhãn hay biểu đồ hiện trên mặt tiền phải trực tiếp phục vụ cho quyết định của người chơi. Thông tin chỉ để "trang trí cho giống thật" nhưng không ảnh hưởng tới bài làm $\rightarrow$ **bỏ**.
2. **Tách rõ Sơ cấp và Thứ cấp:** Thông tin cần nhìn liên tục để thao tác để ở mặt tiền; thông tin chỉ thỉnh thoảng tra cứu (Sổ tay quy định, bối cảnh chi tiết, ví dụ minh họa) **bắt buộc ẩn sau nút mở (Popover / Drawer)**.
3. **Cấm AI tự phát minh khối phụ:** Không tự ý thêm hộp *"Ghi chú mẹo"*, *"Thống kê nhanh"*, *"Thẻ khởi động"*, *"Lịch sử thao tác"* hay câu giải thích dài nếu không có trong yêu cầu của nhiệm vụ đó.
4. **Một tâm điểm hành động:** Dù nhiệm vụ đặc thù có nhiều dữ liệu, mặt tiền vẫn phải hội tụ vào **1 vùng thao tác chính rõ ràng** và **1 nút nộp bài duy nhất**.

### Tầng 2: Ngân Sách Dữ Liệu Riêng Cho Từng Nhiệm Vụ (*Per-Task Overrides*)
Khi khởi tạo hoặc chỉnh sửa bất kỳ ngành nghề mới nào, người thiết kế chỉ cần khai báo đúng **3 dòng ngân sách hiển thị** ngay đầu đặc tả nhiệm vụ đó (AI/lập trình viên chỉ được phép render đúng danh sách này):

```markdown
- Động từ ma sát & Biến cố AI: [1 thao tác đặc trưng của nghề] + [1 mồi nhử sai lầm của AI Co-pilot]
- Dữ liệu Sơ cấp (Mặt tiền được phép hiện): [Danh sách đúng các trường/vật thể phục vụ trực tiếp quyết định + 1 nút nộp]
- Dữ liệu Thứ cấp (Ẩn trong Popover/Drawer): [Bối cảnh sự cố + Sổ tay tối đa 3 quy tắc bình dân]
```
