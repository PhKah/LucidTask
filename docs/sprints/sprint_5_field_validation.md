# HỒ SƠ ĐIỀU PHỐI: SPRINT 5 — THỰC NGHIỆM THỰC ĐỊA & XÁC THỰC GIẢ THUYẾT ĐMST
**Giai đoạn:** Giai đoạn 5 (Sprint 5)  
**Thời lượng dự kiến:** 5 – 7 ngày  
**Mục tiêu Sprint:** Triển khai kiểm thử MVP theo vòng lặp *Build – Measure – Learn* với **15–20 học sinh THPT / sinh viên năm 1** (Vòng 1: 5–7 HS soi lỗi UX → vá `v2.1` → Vòng 2: 10–15 HS đo lường 4 giả thuyết $H_0, H_1, H_2, H_4$; lược bỏ $H_3$ phụ huynh trong phạm vi môn học).

---

## 1. Danh Mục Tài Liệu Bắt Buộc Đọc (Reading Dossier)
1. [docs/validation/Validation_Plan.md](../validation/Validation_Plan.md):
   - Kế hoạch kiểm thử v2.1: 4 Giả thuyết ($H_0, H_1, H_2, H_4$), quy trình 2 vòng lặp và bộ chỉ số thành công.
2. [docs/validation/OBSERVATION_LOG_TEMPLATE.md](../validation/OBSERVATION_LOG_TEMPLATE.md):
   - Biểu mẫu phiếu quan sát thực địa duy nhất (`UAT-OBS-TEMPLATE-02`).
3. [specs/AI_DLC_Eval_&_Data_Feasibility_Spec.md](../../specs/AI_DLC_Eval_&_Data_Feasibility_Spec.md):
   - Mục 4: Khung giảm thiểu thiên vị trong thu thập và đối soát dữ liệu.

---

## 2. Danh Sách Nhiệm Vụ (Sprint Backlog) — `IN PROGRESS`
* [x] `TASK-P5-01`: Hoàn thiện sản phẩm v2.0 (Logistics & QA/Dữ liệu), vượt qua 3 vòng Synthetic Playtest trên Chrome và chuẩn bị triển khai lên Cloudflare Workers.
* [ ] `TASK-P5-02`: Chạy Vòng lặp 1 thực địa (5–7 HS THPT / SV năm 1) để soi lỗi UX & câu chữ → vá bản `v2.1`.
* [ ] `TASK-P5-03`: Chạy Vòng lặp 2 thực địa (10–15 HS THPT / SV năm 1) đo lường định lượng $H_0, H_1, H_2, H_4$.
* [ ] `TASK-P5-04`: Tổng hợp dữ liệu thực địa thật vào báo cáo kết quả kiểm thử môn ĐMST.

---

## 3. Cổng Nghiệm Thu Chất Lượng (Sprint 5 DoD Gate)
- **Tiêu chí (khớp `Validation_Plan.md` v2.1):**
  - $H_0$: $\ge 70\%$ học sinh chấm $\ge 4/5$ rằng biên bản đối soát `MissionDebrief` phản ánh đúng năng lực/thói quen bản thân.
  - $H_1$: $\ge 40\%$ học sinh chọn hoặc bất ngờ tích cực với chương trình ngoài trường top dự định ban đầu.
  - $H_2$: $\ge 75\%$ học sinh chấm $\ge 4/5$ về độ chân thực nghề nghiệp và nêu được góc nhìn mới.
  - $H_4$: Xác định được Top 3 ngành mở rộng qua lượt bấm Fake Door.

