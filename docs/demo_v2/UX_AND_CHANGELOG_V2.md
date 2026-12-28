# TỔNG HỢP CẢI TIẾN UI/UX, LUỒNG PHIÊN & LỊCH SỬ THAY ĐỔI (DEMO V2)

**Phạm vi:** Tổng hợp các cải tiến giao diện, trải nghiệm người dùng và tiến hóa kiến trúc từ mốc `main` (`0505f65`) đến `feat/duc-career-demo-v2` (`7792115`).

---

## 1. So sánh Tổng quan: `main` (`0505f65`) vs. Demo V2 (`7792115`)

| Hạng mục | Bản `main` (`0505f65`) | Bản Demo V2 (`7792115`) |
| :--- | :--- | :--- |
| **Chấm Logistics** | Dùng chung điểm hồ sơ 50/35/15, chịu ảnh hưởng mạnh từ AI, giải trình & nhấp nhanh | Điểm nghiệp vụ riêng `F/B/G` (`50/35/15`); bài thiếu hoặc quá tải không được cấp điểm chính thức |
| **Chấm QA** | Trộn điểm hành vi, thưởng chuyển tab và trừ cố định `12` mỗi báo nhầm | Tách 3 phần `D/L/Quyết định+Căn cứ` (`45/35/20`), trừ báo nhầm theo tỷ lệ đối tượng sạch (`f/m`) |
| **Trợ lý AI** | Bấm nút là tự ghi đè bảng phân bổ / thẻ lỗi / quyết định QA | Chỉ hiện gợi ý soạn sẵn để học sinh tự đối chiếu và tự thao tác; so sánh theo cấu hình tải bất biến thứ tự xe |
| **Big Five & RIASEC** | Luôn sinh đủ 5 số Big Five và mã Holland 3 chữ (`R-E-C`, `I-C-R`) | Bỏ Big Five & mã 3 chữ; hỏi sở thích tự nguyện theo 7 hoạt động và chỉ gom hoạt động *Thích* vào nhóm `C` / `I` |
| **Ghép chương trình** | Cosine Similarity + hệ số sẵn sàng, ép `% khớp 25–99%`, chọn sẵn thẻ đầu | Xếp theo thứ tự ưu tiên *(Sở thích → Bằng chứng → Đồng hạng)* theo nhóm, không chọn sẵn, hiện đủ 5 hoặc 10 thẻ |
| **Tiến độ & Tổng hợp** | Độ tin cậy `60%` / `100%`, nhiệm vụ làm sau ghi đè toàn bộ hồ sơ | Tiến độ `1/2` hoặc `2/2` nhiệm vụ hợp lệ riêng biệt; giữ bản hợp lệ mới nhất của từng nhiệm vụ, hiển thị điểm riêng từng ca |
| **Báo cáo gia đình** | Có số liệu lương, học phí, tỷ lệ việc làm, mốc `185 triệu` và mặc định `88%` | Dùng đúng dữ liệu phiên hiện tại của học sinh, gợi ý bước gia đình đồng hành theo từng ca, hỗ trợ sao chép & in A4 sạch |

---

## 2. Cải tiến UI/UX & Kiểm soát Luồng Phiên

### 2.1. Hiển thị, Typography & Ngôn ngữ
- Chuyển sang phông chữ **Be Vietnam Pro** (Google Fonts), chuẩn hóa cỡ chữ nhỏ, độ tương phản và áp dụng số đều (`tabular-nums`) ở các bảng đối chiếu chi phí/tải trọng.
- Gỡ bỏ thuật ngữ nội bộ trên giao diện người dùng (đổi các nhãn mã `H4`, `v2.0`, `Telemetry Bus`, dòng tỷ trọng RIASEC trên thẻ trang chủ sang nhãn tiếng Việt dễ hiểu, trung tính).
- Tách bạch rõ thông số xe ở sổ tay và giao diện (`xe 20ft tối đa 15 tấn`, mỗi `xe Van tối đa 5 tấn`) và tách riêng thiệt hại với chi phí vận hành trên trang kết quả.

### 2.2. Trải nghiệm Bàn Điều phối Logistics (`LogisticsDispatchBoard`, `LogisticsGuide`, `TruckSlotCard`)
- **Hướng dẫn tương tác 6 bước (`LogisticsGuide.tsx`):** Tự động mở cho người dùng lần đầu (lưu cờ đã xem), hỗ trợ quay lại, bỏ qua hoặc nhấn `Escape`; đồng hồ đếm ngược chỉ bắt đầu chạy sau khi hoàn tất hoặc bỏ qua hướng dẫn lần đầu. Mở lại hướng dẫn hoặc sổ tay không làm mất dữ liệu đang nhập.
- **Sổ tay theo lô (`RulebookPopover`):** Hỗ trợ căn giữa màn hình và cố định tiêu đề cho Logistics để tra cứu nhanh trên cả desktop lẫn điện thoại.
- **Cảnh báo đồng thời đa chiều:** Hiển thị song song cảnh báo quá tải, cảnh báo sai nhiệt độ (dùng chung logic kiểm tra với bộ chấm) và cảnh báo rủi ro thời gian chờ ngoài bãi khi cần.
- **Kiểm soát chặt ô dự toán & nút xóa:**
  - Hàm kiểm tra đầu vào cho cả gõ và dán: chấp nhận trống, `0` hoặc số dương (dấu phẩy/chấm thập phân, nằm trong miền số nguyên an toàn); chặn số âm hoặc chữ ngay tại ô nhập và khóa nút chốt thủ công.
  - Khi hết giờ vẫn tự động nộp đúng 1 lần (chống nộp trùng), bỏ qua giá trị dự toán sai và giải thích rõ trên trang kết quả.
  - Đổi tên nút `Đặt lại` thành **`Xóa phân bổ`** kèm chú thích rõ: chỉ xóa hàng đã xếp trên xe/kho, giữ nguyên dự toán, giải trình, đồng hồ và trạng thái đã xem AI.

### 2.3. Điều hướng, Bảo toàn Dữ liệu Phiên & Báo cáo Gia đình (`App.tsx`, `BlindMatchingCards`, `ParentAlignmentKit`)
- **Tự cuộn về đầu trang (`scrollTo(0, 0)`):** Kích hoạt khi chuyển màn hình (trước khi hộp hướng dẫn định vị), không chạy lại khi nhập liệu hoặc hủy thoát bài.
- **Xác nhận rời bài & Hàng rào bài lỗi:** Hỏi xác nhận khi người dùng rời giữa ca đang làm. Nếu bài làm lỗi (thiếu/quá tải ở Logistics hoặc hết giờ chưa chọn quyết định ở QA), trang kết quả vẫn hiển thị kiểm toán chi tiết nhưng **chặn đường sang hồ sơ từ bài lỗi** và **bảo toàn kết quả hợp lệ trước đó** của nhiệm vụ đó trong phiên.
- **Trang kết quả (`MissionDebrief`) & Hồ sơ (`CompetencyRadar`):** Rút gọn phần tóm tắt AI phía trên để không lặp lại đoạn dài ở tiêu chí 4; bổ sung phần mở/thu gọn lời giải tham khảo và bảng câu hỏi sở thích từng hoạt động ngay trên màn hình kết quả.
- **Ghép nối Ẩn danh & Báo cáo A4 (`BlindMatchingCards`, `ParentAlignmentKit`):**
  - Không chọn sẵn chương trình; học sinh phải chủ động chọn thẻ mới mở khóa được danh tính trường và có thể quay lại đổi lựa chọn.
  - Gỡ bỏ các con số thị trường giả định khỏi giao diện trình bày (vẫn giữ nguyên trong JSON nguồn).
  - Bổ sung nút sao chép tóm tắt văn bản và tinh chỉnh CSS `@media print` (ẩn thanh điều hướng, bỏ màu nền tốn mực, tránh cắt đôi thẻ nhiệm vụ khi in A4).

---

## 3. Lịch sử Tiến hóa & Các Lỗi Trọng yếu Đã Khắc phục

1. **Chặng 1 — Rà soát & Tách công thức Logistics (`0b00973` → `82c1b10`):**
   - *Vấn đề cũ:* Phương án làm hỏng `4 tấn` (thiệt hại `696 triệu`) từng đạt `94/100` điểm hồ sơ, cao hơn phương án AI (`160 triệu`, `64/100`), do thưởng/phạt cảm tính từ cờ AI cộng dồn quá lớn (`~30,9 điểm`).
   - *Cách xử lý:* Tách điểm điều phối `F/B/G` (`50/35/15`), đưa mốc `696 triệu` về đúng `53/100` và từ chối cấp điểm cho phương án thiếu hoặc quá tải.
2. **Chặng 2 — Củng cố UX, Hướng dẫn & Validate đầu vào (`7b7a19f` → `3300a48`):**
   - Bổ sung hộp hướng dẫn 6 bước `LogisticsGuide`, kiểm tra dán/nhập số âm ở ô dự toán, đổi nhãn `Xóa phân bổ`, cuộn đầu trang khi chuyển màn, chặn lối sang hồ sơ từ bài lỗi và gọn hóa ngôn ngữ người dùng.
3. **Chặng 3 — Demo V2 Nhóm C & Nhóm E (`7792115`):**
   - *Khắc phục lỗi 31 điểm do hoán vị xe:* Chuyển so sánh AI sang khóa cấu hình tải độc lập với ID xe (`6/6` hoán vị Van đều đạt `76 điểm`, `191,5 triệu`).
   - *Chuyển sang mô hình bằng chứng & sở thích từng hoạt động:* Chuyển trợ lý AI sang dạng gợi ý không ghi đè; bỏ Big Five / mã Holland 3 chữ / Cosine Similarity; xây dựng công thức QA trừ theo tỷ lệ đối tượng sạch (`f/m`) tách `quyết định (10) + căn cứ (10)`; nâng cấp Matching theo 7 hoạt động cụ thể với đồng hạng minh bạch và báo cáo gia đình bám sát phiên thực tế.
