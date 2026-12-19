# HỒ SƠ ĐIỀU PHỐI: SPRINT 7 — NÂNG CẤP UX v2.1 & QUẢN LÝ SỰ THAY ĐỔI THEO ISSUE
**Giai đoạn:** Giai đoạn 7 (Sprint 7 — v2.1 UX Upgrade & Fake Door `H4`)  
**Dự án:** LucidTask — Nền tảng Hướng nghiệp & Trải nghiệm Tác vụ Thực chứng  
**Quy trình SCM áp dụng:** GitHub Flow + GitHub Issues + Conventional Commits ([CONTRIBUTING.md](../../CONTRIBUTING.md)) + Cloudflare Workers PR Previews  
**Chuẩn thiết kế bắt buộc cho mọi Issue:** [.AGENTS/MICROTASK_STANDARD.md](../../.AGENTS/MICROTASK_STANDARD.md) & [.AGENTS/DESIGN.md](../../.AGENTS/DESIGN.md)

---

## 1. Quy Trình Quản Lý Sự Thay Đổi (Change Management Flow)

Mỗi thay đổi trên mã nguồn **bắt buộc** đi theo chu trình 5 bước để không làm vỡ bản đang chạy hoặc trộn lẫn thay đổi khó truy vết:

1. **1 Issue = 1 Nhánh Git độc lập từ `main`:** Không gom nhiều mục tiêu vào 1 Pull Request.
2. **Khai báo Ngân sách Dữ liệu Tầng 2 trước khi code:** Chỉ được render đúng các trường dữ liệu đã duyệt trong Issue, tuân thủ 4 Luật Tầng 1 (*Có dùng mới hiện, Tách Sơ cấp/Thứ cấp, Cấm tự bịa khối phụ, 1 tâm điểm hành động*).
3. **Commit theo chuẩn Conventional Commits:** `<type>(<scope>): <mô tả ngắn> (refs #ISS-XX)`.
4. **Cổng Kiểm định Cục bộ + CI + Cloudflare PR Preview:**
   - Bắt buộc xanh 100%: `npm run type-check && npm test && npm run build && npx wrangler deploy --dry-run`.
   - Mở Pull Request lên `main`, kiểm tra trực tiếp trên **Cloudflare PR Preview URL** ở cả desktop (`1280×800`) và mobile (`390×844`).
5. **Merge & Đóng Issue:** Chỉ merge vào `main` sau khi vượt qua toàn bộ Acceptance Criteria & bất biến `IT-BLIND-01`.

---

## 2. Bản Đồ 5 Issue Độc Lập (Dependency Map)

```mermaid
flowchart LR
    ISS01["ISS-01: UI Foundation<br/>(CSS Motion + Rulebook Popover + Clean AppShell)"] --> ISS02["ISS-02: Landing Hook &<br/>5 Thẻ Fake Door H4"]
    ISS01 --> ISS03["ISS-03: Logistics v2.1<br/>(SVG 2D + Click-to-Assign)"]
    ISS01 --> ISS04["ISS-04: QA / Dữ liệu v2.1<br/>(Click-to-Flag thẳng vào Ô)"]
    ISS01 --> ISS05["ISS-05: Debrief v2.1<br/>(Hậu quả đời thực + 8h/ngày)"]
```

| Thứ tự | Mã Issue | Tên Issue | Nhánh Git / Commit | Phụ thuộc | Trạng thái |
| :---: | :---: | :--- | :--- | :---: | :---: |
| **1** | **`ISS-01`** | Nền tảng UI: CSS Motion 3 điểm chạm, Popover Sổ tay & dọn `AppShell` | `f5287e4` (`feat/sprint-7-v2-1-ux-upgrade`) | Không | `DONE` |
| **2** | **`ISS-02`** | Landing & $H_4$: Đổi Hook Pain-Point & 5 Thẻ ngành Fake Door bấm được | `95c2759` (`feat/sprint-7-v2-1-ux-upgrade`) | `ISS-01` | `DONE` |
| **3** | **`ISS-03`** | Logistics v2.1: Bàn điều phối 1 màn hình với Khung Xe/Kho SVG 2D (AI 1B) | `4445c62` (`feat/sprint-7-v2-1-ux-upgrade`) | `ISS-01` | `DONE` |
| **4** | **`ISS-04`** | QA / Dữ liệu v2.1: Mặt tiền 1 tâm điểm & `Click-to-Flag` thẳng vào ô | `762252b` (`feat/sprint-7-v2-1-ux-upgrade`) | `ISS-01` | `DONE` |
| **5** | **`ISS-05`** | Debrief v2.1: Hậu quả đời thực, tiết lộ theo nhịp & câu hỏi 8 tiếng/ngày | `1298ef8` (`feat/sprint-7-v2-1-ux-upgrade`) | `ISS-01` | `DONE` |

---

## 3. Đặc Tả Chi Tiết Từng Issue (Sẵn Sàng Tạo Trên GitHub Issues)

### `ISS-01` — Nền tảng UI: CSS Motion thuần, Popover Sổ tay & dọn `AppShell`
- **Nhánh:** `refactor/iss-01-ui-foundation` | **Nhãn:** `refactor`, `ui-governance`, `priority:P0`
- **Phạm vi file:** `src/index.css`, `src/components/AppShell.tsx`, `src/components/missions/RulebookPopover.tsx` *(NEW)*, `tests/unit/sanity.test.tsx`.
- **Mô tả thay đổi:**
  - Thêm đúng 3 chuyển động CSS thuần vào `src/index.css`: `.bar-fill-smooth` (trượt thanh tải trọng), `@keyframes lucid-shake` + `.fault-shake` (rung `200ms` khi sự cố/quá tải), và `.stagger-1/2/3` (mở kết quả theo nhịp).
  - Tạo component dùng chung `RulebookPopover.tsx` để mọi nhiệm vụ đẩy **Sổ tay 3 quy tắc + Bối cảnh** vào lớp Thứ cấp (Luật 2).
  - Gỡ badge trang trí `TELEMETRY: ACTIVE (<50ms)` khỏi `AppShell.tsx` theo Luật 1 (*Có dùng mới hiện*).
- **Acceptance Criteria:**
  - [x] Không cài thêm bất kỳ thư viện animation nào trong `package.json`.
  - [x] `RulebookPopover` mở/đóng mượt bằng click/chạm và phím `Escape`.
  - [x] `npm run type-check && npm test && npm run build` PASS 100%.

---

### `ISS-02` — Landing & $H_4$: Hook Pain-Point & 5 Thẻ ngành Fake Door bấm được
- **Nhánh:** `feat/iss-02-fake-door-h4` | **Nhãn:** `feat`, `validation-h4`, `priority:P0`
- **Phạm vi file:** `src/types/telemetry.ts`, `src/registry/fakeDoors.ts` *(NEW)*, `src/components/IndustrySelector.tsx`, `tests/unit/sanity.test.tsx`.
- **Ngân sách dữ liệu Tầng 2 (Whitelist):**
  - *Mặt tiền:* Hook ngắn gọn đánh vào nỗi sợ chọn nhầm ngành & thử thách AI + 2 thẻ nhiệm vụ chính (*Logistics*, *QA/Dữ liệu*) + lưới 5 thẻ Fake Door (*Kế toán – Tài chính*, *Marketing & Sự kiện*, *Luật Kinh tế*, *Thiết kế UI/UX*, *Y – Điều dưỡng*).
  - *Cắt bỏ:* Gỡ bỏ 3 hộp giải thích nguyên lý trang trí và badge `Độ tin cậy %` trên màn hình chọn ngành.
- **Acceptance Criteria:**
  - [x] Bấm bất kỳ thẻ Fake Door nào → tăng đếm `localStorage`, bắn `fake_door_clicked` qua `TelemetryBus`, mở modal xác nhận nhu cầu & mời thử 1 trong 2 nhiệm vụ mẫu.
  - [x] Có nút phụ gọn nhẹ xem tổng hợp số lượt bấm $H_4$ cho nhóm nghiên cứu ĐMST.
  - [x] Có Unit/Integration test xác minh đếm Fake Door & `TelemetryBus`.

---

### `ISS-03` — Logistics v2.1: Bàn điều phối 1 màn hình với Khung Xe/Kho SVG 2D
- **Nhánh:** `feat/iss-03-logistics-svg-board` | **Nhãn:** `feat`, `logistics`, `priority:P1`
- **Phạm vi file:** `src/components/missions/TruckSlotCard.tsx` *(NEW)*, `src/components/missions/LogisticsDispatchBoard.tsx`, `src/registry/logistics_coldchain/scenario.ts`, `src/engine/MissionEvaluators.ts`, `tests/unit/logisticsEvaluator.test.ts`, `tests/integration/logisticsFlow.test.tsx`.
- **Ngân sách dữ liệu Tầng 2 (Whitelist):**
  - *Động từ ma sát & Bẫy AI:* Xếp phân bổ 42 tấn vào xe/kho không vượt tải trọng & nhiệt độ + 1 biến cố Sếp giục giữa chặng mở mồi nhử `AI Co-pilot` *(chốt theo phương án `1A` hoặc `1B` trước khi mở nhánh)*.
  - *Mặt tiền (Sơ cấp):* Đồng hồ đếm ngược; 3 thẻ Lô hàng (`Tên`, `Số tấn còn lại`, `Nhiệt độ`, `Hậu quả trễ/hỏng`); 6 khung Xe/Kho SVG 2D phẳng (`Tên`, `Dải nhiệt độ`, `Thanh tải trọng trượt mượt`, `Chip hàng đã xếp`); thanh chốt đáy (`Ô thiệt hại dự kiến` + `Ô giải trình ngắn` + `1 nút CHỐT LỆNH`).
  - *Popover (Thứ cấp):* Bối cảnh bão cảng Hải Phòng & Sổ tay 3 quy tắc điều phối qua `RulebookPopover`.
  - *Cắt bỏ:* Không hiện tổng tiền tỷ không dùng, không hiện cột thống kê thừa, không tự bịa thẻ khởi động/chip câu mẫu.
- **Acceptance Criteria:**
  - [x] Hỗ trợ song song `Click-to-Assign` (chọn lô viền `#fa9000` → bấm xe SVG) và `Drag-and-Drop` HTML5; dùng mượt trên laptop & mobile.
  - [x] Vượt định mức tải trọng hoặc sai dải nhiệt độ → khung xe SVG rung `200ms` (`.fault-shake`) và chuyển thanh/viền sang `#c31833` tức thì.
  - [x] Gọn trong 1 khung màn hình laptop `1280×800`, giữ kỷ luật màu `#ffffff / #fa9000 / #c31833`.
  - [x] Toàn bộ test Logistics & build PASS 100%.

---

### `ISS-04` — QA / Dữ liệu v2.1: Mặt tiền 1 tâm điểm & `Click-to-Flag` thẳng vào ô sai
- **Nhánh:** `feat/iss-04-qa-click-to-flag` | **Nhãn:** `feat`, `qa-data`, `priority:P1`
- **Phạm vi file:** `src/components/missions/QaDataWorkbench.tsx`, `src/registry/qa_data_cleaning/scenario.ts`, `tests/integration/qaDataFlow.test.tsx`.
- **Ngân sách dữ liệu Tầng 2 (Whitelist):**
  - *Động từ ma sát & Bẫy AI:* Bấm trực tiếp vào ô sai trên bảng 15 đơn hàng & bước sai trên Sơ đồ luồng 7 bước tiếng Việt + biến cố giục mở bán `20:00` mở mồi nhử `AI Auto-QA`.
  - *Mặt tiền (Sơ cấp):* Đồng hồ đếm ngược; chuyển 2 chế độ xem (`Bảng 15 Đơn Hàng` ↔ `Sơ Đồ Luồng 7 Bước Tiếng Việt`); thanh chốt đáy (`CHẶN MỞ BÁN` / `CHO MỞ BÁN` + `Ô ghi chú ngắn` + `1 nút GỬI BÁO CÁO QA`).
  - *Popover (Thứ cấp):* Sổ tay 3 quy tắc kiểm tra dữ liệu bình dân (0 thuật ngữ chuyên môn) qua `RulebookPopover`.
  - *Cắt bỏ:* Gỡ hoàn toàn cột trái cố định, gỡ hộp *"Thống kê thẻ lỗi đã gắn"*, gỡ nhãn `actor` trang trí trên 7 khối sơ đồ luồng.
- **Acceptance Criteria:**
  - [x] Người chơi bấm thẳng vào **từng Ô dữ liệu** (`Ngày`, `SĐT`, `Đơn giá`, `Thành tiền`, `Địa chỉ`...) để sáng viền `#fa9000` và gắn/gỡ cờ lỗi `#c31833` ngay tại ô.
  - [x] Nút `Xóa thẻ` reset đồng bộ cả cờ `aiTriggered` và `aiExplicitlyRejected`.
  - [x] Không lộ đáp án thật trong Sổ tay Popover; toàn bộ test QA & build PASS 100%.

---

### `ISS-05` — Debrief v2.1: Hậu quả đời thực, Tiết lộ theo nhịp & Câu hỏi "8 tiếng/ngày"
- **Nhánh:** `feat/iss-05-debrief-consequence` | **Nhãn:** `feat`, `debrief`, `priority:P1`
- **Phạm vi file:** `src/types/mission.ts`, `src/types/telemetry.ts`, `src/engine/MissionEvaluators.ts`, `src/components/missions/MissionDebrief.tsx`, `tests/integration/logisticsFlow.test.tsx`, `tests/integration/qaDataFlow.test.tsx`.
- **Mô tả thay đổi:**
  - Sinh **Bản tin Diễn biến Hậu quả Đời thực** tương ứng với đúng kết quả vừa nộp (trạm cân giữ xe quá tải, trái cây hỏng tại bãi, hay chặn kịp lỗi trừ ví `20:00`).
  - Hiển thị theo nhịp CSS nối tiếp (`.stagger-1 → .stagger-2 → .stagger-3`) và bắn `canvas-confetti` khi đạt kết quả tối ưu.
  - Bổ sung khối **Câu hỏi quy đổi lao động ("8 tiếng mỗi ngày")** (*Hào hứng / Chấp nhận được / Kiệt sức — Không hợp*), ghi nhận sự kiện `work_endurance_reflected` qua `TelemetryBus` và tôn vinh giá trị **"Loại trừ sớm ngành không hợp"**.
  - *(Ghi chú phạm vi: Không làm khối "Đọc vị thói quen thao tác").*
- **Acceptance Criteria:**
  - [x] Hậu quả đời thực khớp chính xác 100% với trạng thái quá tải / hỏng hàng / chặn Release của bài làm.
  - [x] Giữ nguyên bất biến `IT-BLIND-01` khi bấm tiếp sang `BlindMatchingCards`.
  - [x] Toàn bộ bộ test (unit + integration) & `wrangler deploy --dry-run` PASS 100%.
