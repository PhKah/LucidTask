# LucidTask — Nền Tảng Hướng Nghiệp & Trải Nghiệm Tác Vụ Thực Chứng

LucidTask là hệ sinh thái trải nghiệm công việc thực chứng dành cho học sinh THPT, giúp kết nối Học sinh, Phụ huynh và Cơ sở Giáo dục thông qua dữ liệu hành vi thực tế thay vì trắc nghiệm tự chấm hay định kiến thương hiệu.

---

## Hệ Thống Tài Liệu Đặc Tả (AI-DLC Specification Suite — Baseline v1.0 Đã Đóng Băng)

Bộ tài liệu thiết kế nền tảng của dự án được cấu trúc theo mô hình **3 Tầng Phân Cấp (Spec-as-Source Flow)** tại `specs/` (đóng băng làm baseline v1.0 để gọn nhẹ khi điều chỉnh phạm vi MVP môn ĐMST). 

👉 **Xem Bản đồ Điều hướng & Giao thức Nạp Context cho AI Agents:** **[specs/SPEC_INDEX.md](./specs/SPEC_INDEX.md)**

### Tóm Tắt 3 Tầng Đặc Tả:

### TẦNG 1: ĐỊNH HƯỚNG & PHẠM VI (Business & Scope)
- [specs/PRD_MVP.md](./specs/PRD_MVP.md) — Mục tiêu sản phẩm, bối cảnh 3 đứt gãy và phân cấp tính năng MoSCoW (*Trả lời: WHY & WHO*).
- [specs/bare_minimum.md](./specs/bare_minimum.md) — Kim chỉ nam triết lý, 6 nguyên lý kiểm duyệt và tiêu chuẩn cốt lõi không thể cắt giảm (*Trả lời: NON-NEGOTIABLE CUT-OFFS*).

### TẦNG 2: ĐẶC TẢ KỸ THUẬT (System & Implementation Specs)
- [specs/SRS.md](./specs/SRS.md) — Bản Master Yêu cầu Chức năng (`FR-01` $\rightarrow$ `FR-09`) & Phi Chức năng (`NFR-01` $\rightarrow$ `NFR-06`) chuẩn IEEE 830 (*Trả lời: WHAT*).
- [specs/Task_Engine_Architecture.md](./specs/Task_Engine_Architecture.md) — Thiết kế kiến trúc động cơ tác vụ, 4 Universal Interaction Archetypes (*Trả lời: HOW ENGINE*).
- [specs/Data_Schema_&_Seed_Data.md](./specs/Data_Schema_&_Seed_Data.md) — Hợp đồng TypeScript và bộ dữ liệu mồi 8 trường học & thị trường lao động (*Trả lời: DATA*).
- [specs/UI_UX_Wireframe_Spec.md](./specs/UI_UX_Wireframe_Spec.md) — Wireframe 3 màn hình và Design Tokens từ [.AGENTS/DESIGN.md](.AGENTS/DESIGN.md) (*Trả lời: HOW UI*).

### TẦNG 3: KIỂM CHỨNG & ĐÁNH GIÁ (Eval & Quality Gates)
- [specs/AI_DLC_Eval_&_Data_Feasibility_Spec.md](./specs/AI_DLC_Eval_&_Data_Feasibility_Spec.md) — Khung CRAFT, ma trận Ground Truth và chiến lược khử thiên vị (*Trả lời: AI EVAL*).
- [specs/Scenario_&_Scoring_Spec.md](./specs/Scenario_&_Scoring_Spec.md) — Storyboards 2 ngành, từ điển Telemetry và công thức toán học tính điểm (*Trả lời: MATH & LOGIC*).
- [specs/QA_TEST_PLAN.md](./specs/QA_TEST_PLAN.md) — Kế hoạch kiểm thử, ma trận Unit/Integration test cases và 7 điều kiện DoD (*Trả lời: QA & TESTING*).

---

## 3. Quản Trị Vòng Đời Dự Án, Chuẩn Thiết Kế & Kiểm Thử MVP (Tài Liệu Sống)
- [./.AGENTS/MICROTASK_STANDARD.md](./.AGENTS/MICROTASK_STANDARD.md) — **Bộ Nguyên Tắc Chung Bất Biến** (3 Luật bản chất nghề, 4 mảng Game/Interaction/Visual/Motion & Quy tắc Quản trị Giao diện 2 Tầng cho mọi ngành tương lai).
- [./.AGENTS/DESIGN.md](./.AGENTS/DESIGN.md) — Hệ thống Design Tokens gốc (`#ffffff`, `#fa9000`, `#c31833`, typography Roboto).
- [./docs/README.md](./docs/README.md) — Cổng điều phối vòng đời dự án & trạng thái triển khai v2.0.
- [./docs/validation/Validation_Plan.md](./docs/validation/Validation_Plan.md) — Kế hoạch kiểm thử MVP v2.1 (2 vòng *Build–Measure–Learn* với 15–20 HS THPT / SV năm 1, tập trung Logistics & QA/Dữ liệu).
- [./docs/validation/OBSERVATION_LOG_TEMPLATE.md](./docs/validation/OBSERVATION_LOG_TEMPLATE.md) — Biểu mẫu phiếu quan sát thực địa duy nhất.
- [./docs/validation/synthetic_playtest/SYNTHETIC_PLAYTEST_LOG.md](./docs/validation/synthetic_playtest/SYNTHETIC_PLAYTEST_LOG.md) — Nhật ký playtest UX giả lập trên Chrome (tách riêng khỏi dữ liệu người thật).
- [./docs/sprints/](./docs/sprints) — Hồ sơ hướng dẫn thực thi các Sprint.
- [./docs/roadmap/](./docs/roadmap) — Lộ trình mở rộng đa ngành và tiến hóa kiến trúc Cloud-Native (Post-MVP).
- [./task/](./task) — Thư mục nhiệm vụ, biểu mẫu kiểm định và kho lưu trữ nhật ký thực thi (Audit Trail).
