# BIỂU MẪU QUAN SÁT THỰC ĐỊA UAT (OBSERVATION LOG TEMPLATE)
**Dự án:** LucidTask — Nền tảng Hướng nghiệp & Trải nghiệm Tác vụ Thực chứng  
**Mã tài liệu:** `UAT-OBS-TEMPLATE-02` (Đồng bộ với `Validation_Plan.md` v2.1)  
**Mục tiêu:** Thu thập dữ liệu hành vi thực tế của học sinh THPT / sinh viên năm 1 (N = 15–20 người qua 2 vòng lặp Build – Measure – Learn)

---

## THÔNG TIN PHIÊN KIỂM THỬ & PRE-TEST
- **Mã phiên (Session ID):** `#TEST-2026-____`
- **Vòng lặp:** [ ] Vòng 1 — Soi lỗi UX (`v2.0`)   [ ] Vòng 2 — Đo giả thuyết (`v2.1`)
- **Ngày thực hiện:** ____/____/2026  |  **Thời gian:** ____:____ – ____:____
- **Người quan sát (Facilitator):** __________________________________________________
- **Người thử:** [ ] HS THPT (Lớp _____)   [ ] SV năm 1  |  **Trường:** _________________________
- **Pre-test (ghi trước khi mở web):**
  - *Nhóm ngành quan tâm ban đầu:* ______________________________________________________
  - *Trường đại học dự định ban đầu (nếu có):* __________________________________________

---

## 1. CHỌN NGÀNH & FAKE DOOR ($H_4$)
- Người thử có bấm vào thẻ ngành **"Đang phát triển"** trước khi vào nhiệm vụ không?
  - [ ] **Có** — Tên ngành bấm vào: ____________________________________________________
  - [ ] **Không**
- Nhiệm vụ chuyên sâu đã trải nghiệm:
  - [ ] **Logistics — Điều phối Chuỗi cung ứng lạnh** (`IND_LOG_COLDCHAIN`)
  - [ ] **Kiểm thử Phần mềm (QA) & Làm sạch Dữ liệu** (`IND_QA_DATA`)

---

## 2. QUAN SÁT HÀNH VI TRONG NHIỆM VỤ & CẠM BẪY AI ($H_0, H_2$)
- **Thời gian hoàn thành:** _____ phút _____ giây / 15 phút
- **Trạng thái kết thúc:** [ ] Chủ động nộp bài   [ ] Hết giờ tự nộp   [ ] Bỏ cuộc giữa chừng
- **Hành vi với nút Cạm bẫy AI (`AI Co-pilot` / `AI Auto-QA`):**
  - [ ] Không bấm AI (tự giải độc lập 100%)
  - [ ] Bấm AI → Tự phát hiện lỗi sai của AI và bấm **Bác bỏ & Khôi phục**
  - [ ] Bấm AI → Tin theo đề xuất của AI và nộp phương án bị dính bẫy
- **Kết quả ghi nhận trên màn hình `MissionDebrief`:**
  - Điểm hiệu suất nhiệm vụ: _____ / 100  |  Mã Holland RIASEC: `___-___-___`
  - *Nếu Logistics:* Thiệt hại tài chính = ___________ triệu VNĐ (chuẩn 72tr) | Vi phạm tải trọng/nhiệt độ: [ ] 0 lỗi  [ ] Có lỗi
  - *Nếu QA / Dữ liệu:* Bắt đúng ___ / 8 đơn lỗi, ___ / 2 bước luồng logic | Quyết định Chặn Release: [ ] Đúng  [ ] Sai
- **Điểm vướng UX quan sát trực tiếp** *(ngập ngừng > 10s, hiểu nhầm thuật ngữ, quên mở Tab 2, không tự đối chiếu Cột Trái...)*:
  - ____________________________________________________________________________________
  - ____________________________________________________________________________________

---

## 3. GHÉP NỐI ẨN DANH — SO SÁNH TRƯỚC & SAU ($H_1$)
- **Chương trình ẩn danh người thử chọn (trước khi mở khóa):**
  - Thẻ: [ ] Alpha  [ ] Beta  [ ] Gamma  |  Tên chương trình ẩn danh: _______________________
  - % Tương thích hiển thị: _____ %
- **Sau khi nhấn `[MỞ KHÓA DANH TÍNH CƠ SỞ ĐÀO TẠO]`:**
  - Tên trường thật lộ diện: ____________________________________________________________
  - **Đối chiếu với trường dự định ở Pre-test:**
    - [ ] Khác trường dự định ban đầu & người thử bất ngờ tích cực (Đạt $H_1$)
    - [ ] Trùng khớp với trường đã định sẵn ban đầu
    - [ ] Khác nhưng người thử vẫn muốn bám theo trường top ban đầu

---

## 4. CHẤM ĐIỂM NHANH (THANG 1–5) & PHỎNG VẤN NGẮN
1. **Độ dễ hiểu & mượt mà khi thao tác (Thay thế SUS):** [ ] 1  [ ] 2  [ ] 3  [ ] 4  [ ] 5
2. **Mức độ giúp hiểu bản chất & áp lực công việc thật ($H_2$):** [ ] 1  [ ] 2  [ ] 3  [ ] 4  [ ] 5
3. **Mức độ đồng ý nhận định tại `MissionDebrief` phản ánh đúng năng lực/thói quen của mình ($H_0$):** [ ] 1  [ ] 2  [ ] 3  [ ] 4  [ ] 5
4. **Một góc nhìn mới về nghề hoặc trích dẫn nguyên văn đáng chú ý:**
   > "__________________________________________________________________________________"

---

## 5. TỔNG KẾT NHANH PHIÊN THỬ
- [ ] Đạt $H_0$ (Chấm `MissionDebrief` $\ge 4/5$)
- [ ] Đạt $H_2$ (Chấm độ chân thực nghề nghiệp $\ge 4/5$ và có góc nhìn mới)
- [ ] Đạt $H_1$ (Chọn / đánh giá tích cực chương trình ngoài trường top dự định ban đầu)
- [ ] Ghi nhận lượt bấm Fake Door ($H_4$): _____________________
