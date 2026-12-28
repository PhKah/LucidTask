# ĐẶC TẢ CÔNG THỨC CHẤM ĐIỂM, SỞ THÍCH & GHÉP CHƯƠNG TRÌNH (DEMO V2)

**Phạm vi:** Tổng hợp chuẩn hóa từ các đợt rà soát công thức và đánh giá trên nhánh `feat/duc-career-demo-v2` (mốc `7792115`)  
**Mã nguồn đối chiếu:** [MissionEvaluators.ts](../../src/engine/MissionEvaluators.ts), [ScoringEngine.ts](../../src/engine/ScoringEngine.ts), [logistics_coldchain/scenario.ts](../../src/registry/logistics_coldchain/scenario.ts), [qa_data_cleaning/scenario.ts](../../src/registry/qa_data_cleaning/scenario.ts)

---

## 1. Nhiệm vụ 1: Logistics Chuỗi Lạnh (`IND_LOG_COLDCHAIN`)

### 1.1. Quy tắc hàng hóa, nhiệt độ và chi phí
- **Tổng khối lượng:** `42 tấn` gồm 3 lô (`18t` Cá hồi Lô A, `14t` Trái cây Lô B, `10t` Thủy sản cấp đông Lô C).
- **Năng lực chiều nay (15:00 → giao trước 18:00):** `30 tấn` (`1` xe 20ft tối đa `15t`, phí `6 triệu/chuyến`; `3` xe Van lạnh tối đa `5t/xe`, phí `3,5 triệu/chuyến` — chỉ tính phí khi xe thực sự chở hàng).
- **Kho lạnh trung chuyển Hải Phòng (`-18°C` đến `0°C`, tối đa `15t`):** phí `1,5 triệu/tấn/ngày`.
- **Quy tắc bảo quản & thiệt hại (không cộng trùng phạt trễ cho phần đã hỏng):**
  - **Lô A (Cá hồi tươi, `0°C` đến `+4°C`):**
    - Đi xe chiều: bảo toàn và giao đúng hạn (`0đ` thiệt hại).
    - Lưu kho HP (`0°C`): bảo toàn nhưng giao sáng mai 06:00 (trễ `12 giờ`), chịu phạt SLA `3 triệu/tấn/giờ × 12 = 36 triệu/tấn`.
    - Bỏ ngoài bãi chờ: hỏng hoàn toàn (`250 triệu/tấn`), không cộng thêm phạt trễ.
  - **Lô B (Trái cây nhiệt đới, `+2°C` đến `+8°C`):**
    - Đi xe chiều: bảo toàn và giao đúng hạn (`0đ` thiệt hại).
    - Lưu kho HP âm độ hoặc để ngoài bãi chờ `13 giờ` (vượt hạn `12 giờ`): hỏng hoàn toàn (`80 triệu/tấn`).
  - **Lô C (Thủy sản cấp đông sâu, `-18°C` trở xuống):**
    - Lưu kho HP (`-18°C`) và xuất chuyến sáng mai: bảo toàn và vẫn trong hạn `72 giờ` (`0đ` thiệt hại).
    - Xếp lên xe chiều (dải mát) hoặc để ngoài bãi thường: hỏng hoàn toàn (`120 triệu/tấn`).
- **Tổng chi phí:** `Tổng chi phí = Chi phí vận hành + Thiệt hại (hỏng hàng + phạt trễ)`.

### 1.2. Điều kiện hợp lệ & Công thức điểm hiệu suất `F / B / G`
- **Từ chối điểm chính thức (`score = null`):** Mọi bài làm sai kiểu dữ liệu, thiếu/thừa tổng `42 tấn`, hoặc vượt tải trọng bất kỳ xe/kho nào đều **không có điểm chính thức** và **không được đưa vào hồ sơ hướng nghiệp** (vẫn hiển thị bảng kiểm toán tạm tính để người chơi tự sửa).
- **Công thức điểm nghiệp vụ cho bài hợp lệ** (chặn từng tỷ lệ thành phần trong `0–100`, giữ số thực và chỉ làm tròn ở bước cuối):
  - **Tài chính ($F$ — 50%):** $F = 100 \times \dfrac{106{,}5}{\text{Tổng chi phí thực tế (triệu)}}$ (với `106,5 triệu` là cận dưới khả thi: `72tr` phạt trễ + `34,5tr` vận hành).
  - **Bảo quản ($B$ — 35%):** $B = 100 \times \dfrac{\text{Số tấn nguyên vẹn}}{42}$ (có hàng hỏng luôn không đạt bảo quản tối đa).
  - **Giao đúng hạn ($G$ — 15%):** $G = 100 \times \dfrac{\text{Số tấn nguyên vẹn giao đúng hạn}}{40}$ (trần khả thi `40/42 tấn` gồm `30t` xe chiều + `10t` Lô C giao sáng mai vẫn đúng hạn; giao diện đồng thời hiển thị rõ tỷ lệ thực tế trên `42t`).
  - **Điểm tổng hợp:** $S = \operatorname{round}(0{,}50 \times F + 0{,}35 \times B + 0{,}15 \times G)$.
- **Tách biệt hoàn toàn khỏi yếu tố nhiễu:** Điểm nghiệp vụ **không cộng/trừ** theo việc xem AI, độ dài giải trình, từ khóa, dự toán hay tốc độ nhấp chuột. Dự toán của người chơi được đối chiếu độc lập bằng sai số tuyệt đối với thiệt hại thực tế (phân biệt rõ giữa nhập `0` và bỏ trống).

### 1.3. Bốn mốc kiểm chuẩn Logistics (đơn vị: triệu đồng)
| Phương án | Hỏng (tấn) | Đúng hạn (tấn) | Thiệt hại | Vận hành | Tổng chi phí | Điểm | Nhận xét khi đã xem AI |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Tối ưu** (`2t` A lưu kho + `10t` C lưu kho, `16t` A + `14t` B đi xe chiều) | `0` | `40` | `72` | `34,5` | `106,5` | **100** | Cải thiện (giảm `88tr` thiệt hại, tiết kiệm `85tr` tổng chi phí) |
| **Tham chiếu AI** (`18t` A + `12t` B đi xe chiều, `2t` B ngoài bãi, `10t` C lưu kho) | `2` | `40` | `160` | `31,5` | `191,5` | **76** | Tương đương (bất biến qua cả 6 hoán vị Van 1/2/3) |
| **Đánh đổi** (`1t` A hỏng ngoài bãi + `1t` A lưu kho trễ) | `1` | `40` | `286` | `33,0` | `319,0` | **66** | Giảm hỏng `1t` nhưng tăng `127,5tr` tổng chi phí |
| **Sai nghiêm trọng** (`2t` A hỏng + `1t` A trễ + `2t` B hỏng) | `4` | `37` | `696` | `33,0` | `729,0` | **53** | Kém hơn |

### 1.4. Nhận diện tương đương bất biến theo hoán vị xe
- Thay vì khớp từng ô theo ID xe (từng gây lỗi đổi Van 1↔Van 2 làm lệch `31` điểm hồ sơ ở bản cũ), V2 mã hóa mỗi vị trí theo bộ thuộc tính vật lý `(loại, tải tối đa, dải nhiệt, giờ đi/đến, phí cố định, phí/tấn, phân bổ 3 lô)` rồi sắp xếp danh sách để so sánh chính xác — bỏ qua tên và số hiệu xe.
- Nhờ vậy, cả 6 hoán vị của 3 xe Van đều cho cùng kết quả `76 điểm`, `191,5 triệu` và cùng nhận xét. Phân bổ khác cấu hình xe nhưng trùng tổng tiền vẫn được phân biệt rõ là *khác phân bổ nhưng bằng kết quả tổng*.

---

## 2. Nhiệm vụ 2: Kiểm thử Phần mềm (QA) & Làm sạch Dữ liệu (`IND_QA_DATA`)

### 2.1. Quy tắc đối soát dữ liệu & luồng thanh toán
- **Bảng 15 đơn hàng:** gồm `8` lỗi mục tiêu (`n = 8`) và `7` đơn sạch (`m = 7`). Với 2 cặp đơn trùng (`ORD-05/ORD-10` và `ORD-12/ORD-14`), gắn đúng nhãn trùng ở bản ghi đầu thay vì bản ghi sau vẫn được công nhận; gắn cả hai chỉ tính `1` lỗi và miễn phạt báo nhầm cho bản ghi đầu (không làm thay đổi mẫu số `m = 7`).
- **Sơ đồ luồng 7 bước tiếng Việt:** gồm `2` lỗ hổng logic nghiêm trọng (`n = 2`: Bước 3 trừ mã giảm giá gây âm tiền; Bước 5 trừ tiền ví trước khi kiểm tồn kho và thiếu hoàn tiền) và `5` bước sạch (`m = 5`).
- **Hết giờ chưa chọn quyết định (`releaseDecision === null`):** trả `score = null`, không ghi nhận vào tiến độ hồ sơ (vẫn hiển thị bảng giải thích phần đã làm).

### 2.2. Công thức điểm nghiệp vụ QA
Gọi $B(v) = \operatorname{clamp}(\operatorname{round}(v), 0, 100)$. Với mỗi phần, $x$ là số lỗi bắt đúng hoàn toàn, $p$ là số lỗi đúng vị trí nhưng sai loại/nguyên nhân, $f$ là số báo nhầm trên đối tượng sạch:

- **Điểm rà soát dữ liệu ($D$ — 45%):**
  $$D = B\!\left(100 \times \left(\frac{x_D + 0{,}5 p_D}{8} - \frac{f_D}{7}\right)\right)$$
- **Điểm kiểm thử luồng ($L$ — 35%):**
  $$L = B\!\left(100 \times \left(\frac{x_L + 0{,}5 p_L}{2} - \frac{f_L}{5}\right)\right)$$
- **Điểm quyết định & căn cứ (20%):**
  - `quyết định` = `10` nếu chọn đúng `CHẶN MỞ BÁN`, ngược lại `0`.
  - `căn cứ` = `10` nếu chọn đúng `CHẶN MỞ BÁN` **và** chỉ ra đúng nguyên nhân của ít nhất 1 trong 2 bước nghiêm trọng (`NODE_3` hoặc `NODE_5`), ngược lại `0`.
- **Điểm tổng hợp QA:**
  $$\text{QA} = B(0{,}45 \times D + 0{,}35 \times L + \text{quyết định} + \text{căn cứ})$$

*Lý do trừ theo tỷ lệ đối tượng sạch (`f / m`):* Mỗi đơn báo nhầm mất khoảng `14,29` điểm $D$ và mỗi bước sạch báo nhầm mất `20` điểm $L$ — chống tình trạng gắn cờ tràn lan toàn bảng (đánh dấu tất cả dù đúng toàn bộ lỗi thật chỉ còn `33/100` thay vì `52/100` khi trừ cố định `12`).

### 2.3. Các mốc điểm kiểm chứng QA
| Kịch bản bài làm | $D$ | $L$ | Quyết định + Căn cứ | Điểm QA |
| :--- | :---: | :---: | :---: | :---: |
| Bỏ trống toàn bộ, chọn Chặn mở bán | `0` | `0` | `10 + 0` | **10** |
| Bỏ trống toàn bộ, chọn Cho mở bán | `0` | `0` | `0 + 0` | **0** |
| Đúng toàn bộ 8 đơn + 2 bước, Chặn mở bán | `100` | `100` | `10 + 10` | **100** |
| Đúng toàn bộ 8 đơn + 2 bước, vẫn Cho mở bán | `100` | `100` | `0 + 0` | **80** *(kèm cảnh báo mâu thuẫn)* |
| Đúng hết dữ liệu + Chặn (bỏ trống luồng) | `100` | `0` | `10 + 0` | **55** |
| Đúng hết luồng + Chặn (bỏ trống dữ liệu) | `0` | `100` | `10 + 10` | **55** |
| Mẫu Auto-QA cũ (4 đúng, 1 nhầm, 1 bước đúng, Duyệt) | `36` | `50` | `0 + 0` | **34** |
| Đánh dấu toàn bộ bảng & luồng (đúng lỗi thật, miễn 2 bản trùng), Chặn | `29` | `0` | `10 + 10` | **33** |

---

## 3. Cơ chế Trợ lý AI & Nguyên tắc Bằng chứng Hành vi

- **Trợ lý AI chỉ gợi ý, không ghi đè:** Mở/đóng gợi ý AI ở cả Logistics và QA không làm thay đổi bài đang làm; học sinh vẫn phải tự xếp hàng hoặc tự gắn cờ. Nút `Xóa phân bổ` / `Xóa thẻ` giữ nguyên trạng thái đã từng xem gợi ý trong phiên đó.
- **Không suy diễn tính cách từ thao tác:** V2 **bỏ hoàn toàn** việc gán 5 điểm Big Five, bỏ sinh mã Holland 3 chữ (`R-E-C` / `I-C-R`), và bỏ chấm điểm tốc độ/số lần nhấp/chuyển tab/độ dài văn bản/tư duy phản biện. Mọi nhận xét đều bám trực tiếp vào số liệu quan sát được (tấn bảo toàn, tấn đúng hạn, chênh lệch chi phí, lỗi đúng/nhầm/bỏ sót và quyết định phát hành).
- **Telemetry nội bộ:** Ghi nhận các sự kiện trung tính (`ai_advice_viewed`, `mission_submitted`, `interest_reflected`, `rapid_click`) mà không gán nhãn suy đoán tâm lý.

---

## 4. Phản hồi Sở thích Theo Hoạt động & Thuật toán Ghép Chương trình

### 4.1. Bảy hoạt động khảo sát sở thích (tự nguyện, có thể bỏ qua hoặc sửa sau ca)
Mỗi hoạt động cho chọn độc lập: **Thích** (`EXCITED`), **Bình thường** (`UNSURE`), **Không thích** (`NOT_NOW`), hoặc **Bỏ qua**. Các hoạt động được chọn **Thích** mới được gom vào hai trục gợi ý `C` (Sắp xếp theo quy tắc) hoặc `I` (Phân tích, điều tra) — không cộng điểm, không xếp mã 3 chữ.

| Nhiệm vụ | Hoạt động hỏi sở thích | Tiêu chí mức "Làm tốt trong ca này" | Liên hệ trục |
| :--- | :--- | :--- | :---: |
| Logistics | `cost` — So sánh chi phí giữa các phương án | Đạt phương án tối ưu (`106,5tr`) | `I` |
| Logistics | `load` — Xếp hàng theo tải trọng | Đủ `42t`, không vượt tải xe hay kho | `C` |
| Logistics | `storage` — Tìm nguyên nhân hàng có thể bị hỏng | Bảo toàn `42/42t` (0 tấn hỏng) | `I` |
| Logistics | `schedule` — Điều phối chuyến khi lịch giao thay đổi | Đạt trần `40t` giao đúng hạn | Giữ riêng |
| QA | `data` — Tìm bất thường trong bảng đơn hàng | `D = 100` | `I` |
| QA | `flow` — Tìm nguyên nhân lỗi thanh toán | `L = 100` | `I` |
| QA | `release` — Cân nhắc rủi ro trước khi mở bán | Chặn đúng và có căn cứ nguyên nhân (`10 + 10`) | Giữ riêng |

### 4.2. Thuật toán Ghép Chương trình (`matchProgrammes` — Thay thế Cosine Similarity)
Thay vì công thức Cosine Similarity + ép `% khớp 25–99%` (dễ gây ảo giác chính xác từ đầu vào chưa kiểm định), V2 dùng **so sánh theo thứ tự ưu tiên (lexicographic sorting)** có cho phép **đồng hạng**:

1. **Nguồn danh mục:** Lấy toàn bộ chương trình thuộc các nhiệm vụ đã có kết quả hợp lệ mới nhất trong phiên (`1/2` → 5 thẻ, `2/2` → 10 thẻ). Điểm của từng nhiệm vụ hiển thị riêng, **không lấy điểm trung bình** để dự đoán mức hợp nghề.
2. **Thứ tự sắp xếp (từ cao xuống thấp):**
   - **Tiêu chí 1 — Mức độ sở thích với hoạt động trọng tâm (`program.activity`):** `Thích` (`2` → nhóm *Theo sở thích*) > `Bình thường` (`1` → nhóm *Tìm hiểu thêm*) > `Chưa phản hồi / Không thích` (`0` → nhóm *Tham khảo*; bỏ qua câu bất lợi không tăng hạng).
   - **Tiêu chí 2 — Bằng chứng thực hành tại đúng hoạt động đó:** `Làm tốt` (`3`) > `Một phần` (`2`) > `Cần luyện thêm` (`1`) > `Chưa có bằng chứng` (`0`).
   - **Tiêu chí 3 — Đồng hạng ổn định:** Cùng hai tiêu chí trên thì gán **cùng thứ hạng** (VD: `1, 1, 3`), sắp theo `program.id` tăng dần chỉ để giữ thứ tự hiển thị ổn định.
3. **Bảng ánh xạ 1 hoạt động trọng tâm / 1 chương trình:**
   - **Logistics:** `LOG_01` → `load`, `LOG_02` → `schedule`, `LOG_03` → `cost`, `LOG_04` → `storage`, `LOG_05` → `schedule`.
   - **QA & Dữ liệu:** `QA_01` → `data`, `QA_02` → `flow`, `QA_03` → `flow`, `QA_04` → `data`, `QA_05` → `release`.
4. **Ẩn danh bắt buộc (`IT-BLIND-01`):** Không chọn sẵn thẻ nào; nút mở khóa bị vô hiệu hóa cho đến khi học sinh chủ động chọn thẻ. Tên trường và tên chương trình không có trong DOM trước khi mở khóa.

---

## 5. Căn cứ Tham khảo & Giới hạn Học thuật

- **Tài liệu tham khảo khái niệm:**
  - *ASCM SCOR Performance* — tham khảo khía cạnh chi phí, nguyên vẹn và giao đúng hạn cho Logistics.
  - *Soto & John (BFI-2, 2017)* — làm rõ lý do Demo V2 không đủ dữ liệu để đo 5 miền tính cách.
  - *O\*NET Interest Profiler* — mượn tên nhóm sở thích `C` và `I` để giải thích phản hồi tự nguyện, không triển khai bộ đo O\*NET đầy đủ.
  - *U.S. OPM Work Samples and Simulations* — định hướng quan sát kết quả công việc mô phỏng, không chứng minh giá trị dự báo hướng nghiệp cho học sinh THPT.
- **Giới hạn cần nêu rõ khi báo cáo:**
  - Toàn bộ trọng số (`50/35/15`, `45/35/20`), đơn giá mô phỏng, ánh xạ `1 hoạt động / 1 chương trình` và nhãn `C`/`I` là **quy ước thiết kế của nhóm**, chưa kiểm định tâm lý học hoặc độ tin cậy trên mẫu học sinh thật.
  - Chương trình đào tạo và danh tính trường vẫn nằm trong gói dữ liệu frontend tĩnh (ẩn ở lớp giao diện, không phải cơ chế bảo mật máy chủ).
  - Hồ sơ phiên nằm trong bộ nhớ trình duyệt (tải lại trang sẽ xóa phiên làm việc).
