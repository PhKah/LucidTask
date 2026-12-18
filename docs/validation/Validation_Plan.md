# KẾ HOẠCH KIỂM THỬ MVP & ĐO LƯỜNG GIẢ THUYẾT (Validation_Plan.md)
**Dự án:** LucidTask — Nền tảng Hướng nghiệp & Trải nghiệm Tác vụ Thực chứng  
**Phạm vi kiểm thử:** Áp dụng quy trình MVP & vòng lặp *Xây dựng – Đo lường – Học hỏi (Build – Measure – Learn)* cho bài tập học phần Đổi mới sáng tạo và Khởi nghiệp  
**Phiên bản:** 2.1 (Đồng bộ với LucidTask v2.0: 2 Nhiệm vụ Chuyên sâu + Fake Door + Blind Matching — Lược bỏ kiểm thử Phụ huynh $H_3$ do giới hạn nguồn lực môn học)  
**Tình trạng:** Sẵn sàng triển khai thực tế  

---

## 1. Chiến lược Phạm vi MVP & Xử lý giới hạn nguồn lực

Thay vì xây dựng dàn trải hàng chục ngành nghề hoặc cố tổ chức kiểm thử song song với cả phụ huynh trong thời gian hạn hẹp của học phần, MVP của LucidTask tập trung 100% vào đối tượng người dùng trực tiếp (**học sinh THPT / sinh viên năm 1**) theo 3 mức độ hoàn thiện:

| Thành phần | Mức độ hoàn thiện | Kỹ thuật MVP | Mục tiêu kiểm thử |
| :--- | :--- | :--- | :--- |
| **Nhiệm vụ Mô phỏng Chuyên sâu (Trọng tâm)** | Cao (High-Fidelity) | Single-Feature MVP | Kiểm chứng trực tiếp trải nghiệm nhập vai **100% phi trắc nghiệm** (10–15 phút/nhiệm vụ) gồm *Bảng thống kê thụ động*, *Cạm bẫy AI Co-pilot* và *Biên bản đối soát `MissionDebrief`* trên 2 ngành đại diện: **Logistics chuỗi lạnh** (`IND_LOG_COLDCHAIN`) và **QA / Làm sạch dữ liệu** (`IND_QA_DATA`). |
| **Chọn ngành mở rộng** | Cửa giả | Fake Door MVP | Hiển thị thêm 4–6 ngành phổ biến (*Marketing, Kế toán – Tài chính, Thiết kế đồ họa, Luật Kinh tế, Y – Điều dưỡng...*) ở trạng thái *"Đang phát triển"*. Ghi nhận lượt bấm để đo nhu cầu mở rộng bằng hành vi thật, sau đó mời người dùng trải nghiệm 1 trong 2 ngành mẫu. |
| **Hồ sơ Big Five / RIASEC & Blind Matching** | Trung bình (Medium-Fidelity) | Dữ liệu tĩnh (Seed Data) | Hiển thị điểm hành vi thực chứng (Big Five + mã Holland RIASEC) và ghép nối với bộ dữ liệu tĩnh **5 chương trình đào tạo/ngành** (ẩn tên trường 100% theo bất biến `IT-BLIND-01` cho tới khi bấm Mở khóa). |

> **Ghi chú ranh giới phạm vi (Cắt giảm $H_3$):** Tính năng Báo cáo Đồng thuận A4 dành cho phụ huynh (`ParentAlignmentKit`) đã có sẵn trong sản phẩm ở mức tự động xuất PDF, tuy nhiên **giả thuyết $H_3$ (kiểm thử thực địa với phụ huynh) được chủ động loại khỏi phạm vi kiểm thử đợt này** do rào cản tiếp cận và sắp xếp lịch hẹn phụ huynh trong khuôn khổ môn học, dành cho giai đoạn triển khai sau học phần (Post-MVP).

---

## 2. Hệ thống Giả thuyết Kiểm chứng (4 Giả thuyết — Tập trung vào Học sinh)

### A. Giả thuyết Trọng tâm (Đo trực tiếp qua 2 Nhiệm vụ Chuyên sâu)

| Mã | Tuyên ngôn Giả thuyết | Cơ chế tác động trên LucidTask v2.0 | Chỉ số đo lường | Ngưỡng xác thực |
| :--- | :--- | :--- | :--- | :--- |
| **$H_0$** *(Tự kiểm soát & Phản biện AI)* | Khi đặt học sinh vào môi trường làm việc có **Bảng thống kê thụ động** (không nhắc lỗi đỏ) và **Cạm bẫy AI Co-pilot**, biên bản đối soát `MissionDebrief` giúp học sinh nhận diện rõ thói quen thao tác, độ cẩn trọng và điểm mạnh/yếu thật của bản thân hơn bài trắc nghiệm tự đánh giá. | Bảng thụ động (`Passive Resource Ledger` / bảng 15 đơn), nút `AI Co-pilot` / `AI Auto-QA` và màn hình đối soát `MissionDebrief`. | Tỷ lệ học sinh đồng ý rằng nhận định và điểm đối soát tại `MissionDebrief` phản ánh đúng năng lực/thói quen làm việc của mình (thang 1–5 đạt $\ge 4$ hoặc xác nhận *"Đúng"*). | **$\ge 70\%$** |
| **$H_2$** *(Trải nghiệm Thực chứng Phi trắc nghiệm)* | Thực hiện trực tiếp nhiệm vụ mô phỏng chuyên sâu (10–15 phút điều phối 42 tấn hàng lạnh hoặc săn lỗi 15 đơn hàng + sơ đồ luồng tiếng Việt) giúp học sinh hình dung rõ bản chất và áp lực công việc thực tế hơn hẳn việc đọc mô tả ngành hay làm trắc nghiệm truyền thống. | Toàn bộ luồng `MissionBriefing → Bàn làm việc chủ động → MissionDebrief`. | Tỷ lệ học sinh chấm **$\ge 4/5$** về độ chân thực nghề nghiệp và nêu được ít nhất **1 góc nhìn mới** về nghề mà trước đây chưa từng nghĩ tới. | **$\ge 75\%$** |

### B. Giả thuyết Bổ trợ & Đo nhu cầu mở rộng

| Mã | Tuyên ngôn Giả thuyết | Cách thực hiện tinh gọn | Ngưỡng / Đầu ra kỳ vọng |
| :--- | :--- | :--- | :--- |
| **$H_1$** *(Blind Matching — Chống thiên kiến trường top)* | Khi ẩn tên trường ở bước ghép nối, học sinh có xu hướng chọn chương trình dựa trên nội dung môn học và mức độ tương thích năng lực thay vì chỉ bám vào thương hiệu trường top dự định ban đầu. | Ghi nhận **trường đại học dự định ban đầu** trước khi chơi (Pre-test); sau nhiệm vụ cho chọn thẻ ẩn danh rồi bấm Mở khóa tên trường và so sánh Trước – Sau. | **$\ge 40\%$** học sinh chọn (hoặc bất ngờ tích cực với) một chương trình ngoài trường top dự định ban đầu. |
| **$H_4$** *(Nhu cầu ngành — Fake Door)* | Học sinh có nhu cầu trải nghiệm rõ rệt ở một số nhóm ngành ưu tiên để làm căn cứ hành vi cho lộ trình mở rộng sau MVP. | Thống kê lượt bấm vào 4–6 thẻ ngành *"Đang phát triển"* trên màn hình `IndustrySelector`. | Xác định được **Top 3 ngành** có lượt bấm cao nhất để ưu tiên xây dựng ở giai đoạn Post-MVP. |

---

## 3. Quy trình Kiểm thử 2 Vòng lặp (Build – Measure – Learn)

- **Tổng quy mô mẫu mục tiêu:** **15–20 học sinh THPT / sinh viên năm 1** (ưu tiên tuyển nhóm đang cân nhắc khối Kinh tế–Vận hành và CNTT–Dữ liệu để tăng độ sát với 2 nhiệm vụ hiện có).
- **Thời lượng mỗi phiên kiểm thử:** **15–20 phút/người** (phù hợp với độ dài 10–15 phút thực tế của 1 nhiệm vụ chuyên sâu).

### Vòng lặp 1: Thử nghiệm Soi lỗi Trải nghiệm — 5–7 học sinh (Bản `v2.0`)
- **Mục tiêu:** Phát hiện sớm các điểm nghẽn thực tế về độ rõ của hướng dẫn, mật độ chữ trên bảng điều phối / bảng 15 đơn hàng, thời lượng làm bài và cảm nhận với Cạm bẫy AI.
- **Kịch bản mỗi phiên (15–20 phút):**
  1. **Mở đầu & Pre-test (2 phút):** Ghi nhận nhóm ngành và **trường đại học dự định ban đầu** của học sinh. Giải thích bản thử nghiệm hiện mở 2 ngành mẫu; để học sinh tự chọn trên màn hình `IndustrySelector` (ghi nhận nếu bấm vào thẻ Fake Door trước).
  2. **Trải nghiệm trực tiếp (10–13 phút):** Học sinh tự thao tác từ `MissionBriefing` → 1 nhiệm vụ chính (*Logistics* hoặc *QA/Dữ liệu*) → `MissionDebrief` → `BlindMatchingCards` (chọn thẻ ẩn danh rồi mở khóa). Nhóm không gợi ý đáp án, chỉ quan sát điểm ngập ngừng và ghi nhận hành vi với nút `AI Co-pilot` / `AI Auto-QA`.
  3. **Phỏng vấn nhanh (4–5 phút):** Hỏi 3 câu trọng tâm: *Đoạn nào khó hiểu hoặc phải đọc lại nhiều nhất? Cảm giác khi thấy kết quả đối soát `MissionDebrief` (và bẫy AI nếu có bấm) ra sao? Hình dung về nghề sau 15 phút có khác ban đầu không?*
- **Đầu ra Học hỏi & Cải tiến (Learn → Build `v2.1`):** Tổng hợp 2–3 điểm vướng lặp lại nhiều nhất, chỉnh sửa trực tiếp giao diện/câu chữ trên web để ra bản **MVP `v2.1`** trước khi chạy Vòng 2.

### Vòng lặp 2: Đo lường Giả thuyết Cốt lõi — 10–15 học sinh (Bản `v2.1`)
- **Mục tiêu:** Thu thập dữ liệu định lượng cho cả 4 giả thuyết **$H_0, H_2, H_1, H_4$** trên bản đã tinh chỉnh `v2.1`.
- **Cách làm (15–20 phút/người):** Chạy cùng kịch bản Vòng 1 trên bản `v2.1`, điền đầy đủ **Phiếu Quan sát** và thu **3 điểm chấm nhanh thang 1–5** (gọn nhẹ thay thế bảng SUS 10 câu):
  1. *Độ dễ hiểu & mượt mà khi thao tác (thay thế SUS):* `1 – 5`
  2. *Mức độ giúp hiểu bản chất & áp lực công việc thật ($H_2$):* `1 – 5`
  3. *Mức độ đồng ý rằng biên bản đối soát `MissionDebrief` phản ánh đúng năng lực/thói quen của bản thân ($H_0$):* `1 – 5`

---

## 4. Bộ Chỉ số Tổng hợp Đưa vào Báo cáo Học phần

| Chỉ số | Cách tính / Nguồn thu | Mục tiêu |
| :--- | :--- | :---: |
| **Độ tin cậy Đối soát Hành vi ($H_0$)** | Tỷ lệ HS chấm $\ge 4/5$ (hoặc xác nhận đúng) với nhận định tại `MissionDebrief` / Tổng số HS | **$\ge 70\%$** |
| **Tỷ lệ Hoàn thành Nhiệm vụ** | Số HS hoàn thành & nộp bài trước khi hết giờ / Tổng số HS bắt đầu | **$\ge 75\%$** |
| **Điểm Chân thực Nghề nghiệp ($H_2$)** | Tỷ lệ HS chấm $\ge 4/5$ về mức độ hiểu bản chất nghề + nêu được góc nhìn mới | **$\ge 75\%$** |
| **Điểm Dễ sử dụng (Thay thế SUS)** | Điểm trung bình thang `1–5` (so sánh cải thiện Vòng 1 `v2.0` vs Vòng 2 `v2.1`) | **$\ge 4.0 / 5.0$** |
| **Tác động Blind Matching ($H_1$)** | Tỷ lệ HS chọn (hoặc bất ngờ tích cực với) chương trình khác trường top dự định ban đầu | **$\ge 40\%$** |
| **Tỷ lệ Phản biện Cạm bẫy AI** *(Chỉ số hành vi bổ sung)* | Phân bổ 3 nhóm: *Không bấm AI* / *Bấm & Bác bỏ* / *Bấm & Dính bẫy* | Ghi nhận định lượng làm bằng chứng thuyết trình |
| **Xếp hạng Nhu cầu Ngành ($H_4$)** | Bảng đếm lượt bấm vào các thẻ ngành Fake Door trên `IndustrySelector` | **Top 3 ngành ưu tiên** |

---

## 5. Mẫu Phiếu Quan sát Thực địa (Single Source of Truth)

Để tránh lệch phiên bản giữa nhiều tài liệu, toàn bộ biểu mẫu ghi chép chi tiết cho từng phiên thử nghiệm (`#TEST-2026-____`, Pre-test trường dự định, Fake Door, hành vi Cạm bẫy AI, `MissionDebrief` và Blind Matching Trước–Sau) được quản lý tập trung tại một file duy nhất:

👉 **[OBSERVATION_LOG_TEMPLATE.md](./OBSERVATION_LOG_TEMPLATE.md)** *(Mã tài liệu: `UAT-OBS-TEMPLATE-02`)*
