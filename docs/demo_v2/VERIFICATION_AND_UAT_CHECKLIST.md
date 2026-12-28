# HỒ SƠ KIỂM ĐỊNH KỸ THUẬT, 12 CA GIẢ LẬP & CHECKLIST THỦ CÔNG (DEMO V2)

**Phạm vi:** Tổng hợp toàn bộ kết quả kiểm thử tự động, kiểm thử trình duyệt, 12 ca giả lập đối chiếu và danh sách kiểm tra thủ công cho nhánh `feat/duc-career-demo-v2` (mốc `7792115`).

---

## 1. Kết quả Cổng Kiểm định Tự động

| Hạng mục kiểm tra | Kết quả đo được | Ghi chú phạm vi |
| :--- | :--- | :--- |
| `npm run type-check` | **PASS (`0` lỗi)** | TypeScript strict mode toàn dự án |
| `npm test` (Vitest 5.1.2) | **112 / 112 PASS (13 tệp)** | Tăng từ 27 test trên `main` lên 112 test; giữ nguyên bất biến ẩn danh `IT-BLIND-01` |
| `npm run test:coverage` (`src/engine/**`) | **98,91% statements · 96,73% branches · 100% functions · 98,76% lines** | Chỉ đo `MissionEvaluators`, `ScoringEngine`, `TelemetryBus` (không suy rộng ra độ phủ UI) |
| `npm run build` (Vite 8.4.4) | **PASS (`379ms`)** | Gói JS chính `325,53 kB` (`101,40 kB` gzip) |
| `npx wrangler deploy --dry-run` | **PASS** | Đọc đủ 4 tài sản tĩnh trong `dist/` |

### Phạm vi kiểm thử biên & hồi quy trong bộ 112 test
- **Logistics:** Duyệt `190` cách chia nguyên tấn Lô A, kiểm tra đầy đủ các vị trí Lô B/C, 4 mốc chuẩn (`100 / 76 / 66 / 53`), `6` hoán vị Van 1/2/3, phân bổ cùng tổng tiền nhưng khác cấu hình xe, quá tải, thiếu hàng, hết giờ, dự toán âm/chữ/trống và tính đơn điệu.
- **QA:** Duyệt toàn bộ **`25.920` tổ hợp biên** (`360` tổ hợp dữ liệu × `36` tổ hợp luồng × `2` quyết định) xác nhận tính đơn điệu theo lỗi đúng/báo nhầm và chặn trong `0–100`; kiểm tra riêng 2 cặp đơn trùng (`ORD-05/10`, `ORD-12/14`), trường hợp đánh dấu toàn bộ bảng (`33/100`) và hết giờ chưa quyết định (`score = null`).
- **Hồ sơ & Matching:** Kiểm tra thứ tự ngược (QA → Logistics), làm lại bài hợp lệ thay thế bản cũ, làm lỗi giữ nguyên bản hợp lệ cũ, bỏ qua sở thích sau khi đã chọn, không hiển thị trung bình, đổi thứ tự danh mục/ID không đổi nhóm ưu tiên và ẩn danh hoàn toàn tên trường trước khi chọn mở.

---

## 2. Đối chiếu 12 Hồ sơ Giả lập (`tests/unit/groupE.test.ts`)

*(Lưu ý: Đây là bộ ca giả lập kiểm tra tính nhất quán của thuật toán trong `tests/unit/groupE.test.ts`, không phải số liệu khảo sát học sinh thật.)*

| Ca giả lập | Nhóm ưu tiên đầu ra (Demo V2) | Bằng chứng & Lý do hiển thị |
| :--- | :--- | :--- |
| 1. Logistics giỏi (`100`), thích **chi phí** | `LOG_03` | Tổng `106,5tr`, thấp hơn mốc AI `85 triệu` |
| 2. Logistics giỏi (`100`), thích **xếp hàng** | `LOG_01` | Xếp đủ `42 tấn` và đúng tải trọng |
| 3. Logistics giỏi (`100`), **không thích** cả 4 việc | 5 thẻ tham khảo đồng hạng | Ghi nhận thế mạnh nhưng tôn trọng lựa chọn, không ép tiếp tục |
| 4. Logistics yếu (`53`), thích **chi phí** | `LOG_03` | Tổng `729tr` (cao hơn mốc AI) → gợi ý lập bảng so chi phí |
| 5. QA giỏi (`100`), thích **dữ liệu** | `QA_01`, `QA_04` *(đồng hạng)* | Bắt đúng `8/8` đơn lỗi, `0` báo nhầm |
| 6. QA giỏi (`100`), thích **tìm nguyên nhân lỗi** | `QA_02`, `QA_03` *(đồng hạng)* | Đúng nguyên nhân `2/2` bước lỗi, `0` báo nhầm |
| 7. QA giỏi (`100`), **không thích** cả 3 việc | 5 thẻ tham khảo đồng hạng | Điểm `100` không ép học sinh theo ngành |
| 8. QA yếu, thích **điều tra luồng** | `QA_02`, `QA_03` *(đồng hạng)* | Bỏ sót 2 bước → gợi ý vẽ đường đi của tiền |
| 9. Giỏi cả 2 ca, thích **bảo quản**, không thích QA | `LOG_04` | Bảo toàn `42/42 tấn` nguyên vẹn |
| 10. Giỏi cả 2 ca, thích **quyết định**, không thích Logistics | `QA_05` | Chặn mở bán đúng và nêu đúng nguyên nhân lỗi nghiêm trọng |
| 11. Giỏi cả 2 ca, **bỏ qua** toàn bộ câu hỏi sở thích | 10 thẻ tham khảo đồng hạng | Có bằng chứng làm tốt, không suy diễn sở thích |
| 12. Giỏi cả 2 ca, **không thích** cả hai ngành | 10 thẻ tham khảo đồng hạng | Ghi nhận phản hồi từ chối, không chọn thay học sinh |

---

## 3. Kiểm thử Trình duyệt Headless & Giới hạn Chưa Kiểm tra

- **Đã kiểm tra trên Chrome headless (Playwright + `vite preview` bản production cục bộ):**
  - 5 khung nhìn: `1920×1080`, `1366×768`, `768×1024`, `390×844`, `360×800` — **0 lỗi tràn ngang toàn trang**, hộp hướng dẫn không vượt khung nhìn.
  - Đi trọn 2 luồng liên tiếp (Logistics → hồ sơ `1/2` → mở danh tính → báo cáo → quay về → QA → hồ sơ `2/2`), kiểm tra thao tác bàn phím cơ bản (`Tab`, `Space`, `Enter`) tại `360px`, kiểm tra nút sao chép bằng clipboard giả lập và xuất PDF A4 trực tiếp bằng Chrome (không còn nền màu tốn mực, không cắt đôi thẻ nhiệm vụ).
- **Chưa kiểm tra (cần xác minh thực tế trước khi chạy UAT đại trà):**
  - Thiết bị cảm ứng vật lý (iOS/Android), bàn phím ảo che ô nhập, trình duyệt Safari & Firefox.
  - Nút `Back` thật của trình duyệt, hộp thoại in giấy thật, quyền Clipboard trên HTTPS thật và tải phông chữ `Be Vietnam Pro` qua mạng ngoài.

---

## 4. Checklist Kiểm tra Thủ công & Quyết định Mở cho Trưởng nhóm

### 4.1. Danh sách kiểm tra thủ công hợp nhất (khi test trên Preview URL / thiết bị thật)
- [ ] **Onboarding Logistics:** Mở phiên mới, đi qua 6 bước `LogisticsGuide`, thử quay lại, bỏ qua và bấm `Escape`; xác nhận đồng hồ chỉ chạy sau khi đóng hướng dẫn lần đầu.
- [ ] **Tương tác bảng & Cảnh báo:** Xếp hàng bằng chạm trên điện thoại và kéo-thả trên laptop; đưa Lô B ra bãi chờ và xếp quá tải Lô C vào Van để xác nhận hiện đồng thời nhiều cảnh báo; mở lại hướng dẫn/sổ tay không làm mất dữ liệu.
- [ ] **Validate dự toán & Xóa phân bổ:** Thử gõ và dán số âm, chữ, số quá lớn, `0`, số thập phân và bỏ trống; xác nhận nút `Xóa phân bổ` giữ nguyên dự toán, giải trình, đồng hồ và trạng thái đã xem AI.
- [ ] **Trợ lý AI & Hoán vị xe:** Mở/đóng gợi ý AI 2 lần sau khi xếp `10t` Lô C vào kho → xác nhận bảng không bị ghi đè; thử đổi toàn bộ hàng giữa Van 1 và Van 2 → xác nhận cùng `76 điểm` và `191,5 triệu`.
- [ ] **Hàng rào bài lỗi & Hết giờ:** Thử nộp khi quá tải hoặc để hết giờ khi thiếu hàng / QA chưa chọn quyết định → xác nhận không có đường sang hồ sơ từ bài lỗi và kết quả hợp lệ trước đó vẫn còn nguyên.
- [ ] **Phản hồi sở thích, Ẩn danh & A4:** Chọn sở thích trái chiều giữa 2 nhiệm vụ, kiểm tra thứ tự nhóm thẻ và thẻ đồng hạng; xác nhận nút mở khóa bị khóa khi chưa chọn thẻ; mở danh tính, kiểm tra nút sao chép và xem trước bản in A4 trên cả 2 chiều màn hình.

### 4.2. Các điểm trưởng nhóm cần chốt trước khi thử nghiệm thực địa (Sprint 5)
1. **Chốt danh sách hoạt động trọng tâm:** Xác nhận bảng ánh xạ `1 hoạt động chính / 1 chương trình` (`LOG_01..05`, `QA_01..05`) xem có cần chuyên gia ngành rà soát lại trước khi mở rộng không.
2. **Chốt ngôn ngữ truyền thông môn ĐMST:** Đồng bộ slide thuyết trình và [Validation_Plan.md](../validation/Validation_Plan.md) với mô hình Demo V2 (bỏ Big Five / mã Holland 3 chữ / `% khớp`, nhấn mạnh đánh giá thực chứng theo hành vi và sở thích từng hoạt động).
3. **Quan sát thực tế ở Vòng 1 UAT:** Kiểm tra xem học sinh THPT có dễ hiểu tiến độ `1/2`–`2/2`, phân biệt được *gợi ý AI* với *đáp án chuẩn*, và hiểu được ý nghĩa các thẻ đồng hạng trong `BlindMatchingCards` hay không.
