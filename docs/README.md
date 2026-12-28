# TÀI LIỆU QUẢN TRỊ TIẾN TRÌNH & LỘ TRÌNH DỰ ÁN (PROJECT LIFECYCLE & EXECUTION HUB)
**Dự án:** LucidTask — Nền tảng Hướng nghiệp & Trải nghiệm Tác vụ Thực chứng  
**Mục tiêu thư mục:** Quản lý quy trình triển khai từng Sprint, hồ sơ thực nghiệm UAT thực địa và bản đồ phát triển tương lai (Post-MVP)  
**Mối quan hệ với `specs/` & `.AGENTS/`:** [specs/](../specs) lưu giữ 10 bản vẽ đặc tả kỹ thuật nền tảng v1.0 (**đã đóng băng** để gọn nhẹ cho quy mô học phần ĐMST); [.AGENTS/MICROTASK_STANDARD.md](../.AGENTS/MICROTASK_STANDARD.md) khóa **Bộ Nguyên Tắc Chung Bất Biến** cho mọi nhiệm vụ & giao diện phát triển về sau; `docs/` điều phối tiến trình triển khai hiện tại (v2.0+) và kế hoạch kiểm thử thực tế.

---

## 1. Cấu Trúc Tổng Quan Thư Mục `docs/`

```
docs/
├── README.md                          # (File này) Cổng điều hướng tổng quan vòng đời dự án
├── PHASED_IMPLEMENTATION_PLAN.md      # Kế hoạch tổng thể 5 giai đoạn & ma trận Đầu vào / Đầu ra
│
├── sprints/                           # HỒ SƠ ĐIỀU PHỐI TỪNG SPRINT (Reading Dossiers)
│   ├── sprint_0_scaffolding.md        # [DONE] Sprint 0: Scaffolding, Design Tokens & Build Tooling
│   ├── sprint_1_core_engine.md        # [DONE] Sprint 1: Type Contracts, Động cơ Tính điểm & Seed Data
│   ├── sprint_2_task_workspace.md     # [DONE] Sprint 2: Không gian Tác vụ, 2 Archetypes & Live HUD
│   ├── sprint_3_blind_matching.md     # [DONE] Sprint 3: Radar 3 trục & Khung Ghép nối Ẩn danh
│   ├── sprint_4_parent_alignment.md   # [DONE] Sprint 4: Báo cáo Phụ huynh & Xuất bản in A4
│   ├── sprint_5_field_validation.md   # [IN PROGRESS] Sprint 5: Thực nghiệm MVP ĐMST (15–20 HS/SV, Build-Measure-Learn)
│   ├── sprint_6_diegetic_gamification.md # [ARCHIVED v1.0] Sprint 6: Diegetic UI 3 ngành cũ (đã thay bằng v2.0 Logistics & QA)
│   └── sprint_7_v2_1_ux_upgrade.md    # [DONE] Sprint 7: Nâng cấp UX v2.1 & Fake Door H4 (hoàn thành 5/5 Issues: ISS-01 → ISS-05)
│
├── demo_v2/                           # TÀI LIỆU TỔNG HỢP DEMO V2 (Chấm điểm thực chứng & Ghép theo hoạt động)
│   ├── SCORING_AND_MATCHING_SPEC.md   # Đặc tả công thức Logistics F/B/G, QA D/L, sở thích 7 hoạt động & Matching đồng hạng
│   ├── UX_AND_CHANGELOG_V2.md         # Tổng hợp cải tiến UI/UX, luồng phiên & lịch sử sửa lỗi từ main -> Demo V2
│   └── VERIFICATION_AND_UAT_CHECKLIST.md # Bằng chứng 112/112 test, 12 ca giả lập, kiểm thử Chrome & checklist thủ công
│
├── validation/                        # HỒ SƠ THỰC NGHIỆM ĐMST (Dành cho test thật & kế hoạch)
│   ├── Validation_Plan.md             # Kế hoạch kiểm thử v2.1 (2 vòng Build-Measure-Learn, bỏ H3)
│   ├── OBSERVATION_LOG_TEMPLATE.md    # Mẫu phiếu quan sát thực địa duy nhất (UAT-OBS-TEMPLATE-02)
│   └── synthetic_playtest/            # TÁCH RIÊNG: Kiểm thử giả lập UX tự động (không phải số liệu người thật)
│       └── SYNTHETIC_PLAYTEST_LOG.md  # Nhật ký 3 vòng AI Persona soi lỗi UX trên Chrome
│
└── roadmap/                           # LỘ TRÌNH MỞ RỘNG TƯƠNG LAI (POST-MVP & COMMERCIAL)
    ├── post_mvp_features.md           # Kế hoạch mở rộng 20+ cụm ngành nghề, Task CMS & B2B Portal
    ├── architecture_evolution.md      # Lộ trình nâng cấp: Backend PostgreSQL, Cloud Sync, Mobile PWA
    └── gamification_diegetic_ui_rfc.md # ĐẶC TẢ ĐỘT PHÁ: Giao diện Diegetic UI & 5 Nguyên lý Game hóa Lao động
```

---

## 2. Phân Định Ranh Giới: `specs/` vs `docs/` vs `task/`

```
┌─────────────────────────────────┐      ┌─────────────────────────────────┐      ┌─────────────────────────────────┐
│            specs/               │      │             docs/               │      │             task/               │
│    (ĐẶC TẢ KỸ THUẬT GỐC)        │      │    (QUẢN TRỊ VÒNG ĐỜI & SPRINT) │      │     (THỰC THI & KIỂM TOÁN)      │
├─────────────────────────────────┤      ├─────────────────────────────────┤      ├─────────────────────────────────┤
│ • PRD, SRS, SDD, ERD            │ ───► │ • Hồ sơ đọc từng Sprint         │ ───► │ • task_template.md              │
│ • Architecture, Schemas, Tokens │      │ • Lộ trình 5 Giai đoạn          │      │ • Log/[Date]_[TASK-ID].md       │
│ • Scoring Math, QA Test Plan    │      │ • Nghiệm thu UAT & Roadmap      │      │ • Audit Trail & Commit Hash     │
│ [Chân lý kỹ thuật duy nhất]     │      │ [Điều phối Agile & Chiến lược]  │      │ [Minh chứng kiểm định thực tế]  │
└─────────────────────────────────┘      └─────────────────────────────────┘      └─────────────────────────────────┘
```

1. **`specs/` (Chân lý kỹ thuật - SSOT):** Không bao giờ thay đổi theo từng sprint. Đây là nơi chứa bản vẽ thiết kế, hợp đồng dữ liệu, công thức toán học và tiêu chuẩn chất lượng của toàn bộ hệ thống.
2. **`docs/` (Điều phối tiến trình & Tương lai):** Tổ chức việc đọc và chia nhỏ mục tiêu theo từng Sprint ngắn hạn (MVP) và vạch ra lộ trình mở rộng dài hạn (Post-MVP).
3. **`task/` (Nhật ký thực thi tại trận):** Nơi lưu trữ mã nguồn các task chi tiết, checklist kiểm thử và commit hash lịch sử của mỗi lập trình viên / AI Agent.

