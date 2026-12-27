# LucidTask — Báo cáo phân tích công thức Logistics

**Phạm vi** — Nhiệm vụ `IND_LOG_COLDCHAIN`, nhánh `fix/duc-ui-ux`, HEAD `0b00973`. Báo cáo đọc trực tiếp cây làm việc có 12 tệp đã thay đổi so với HEAD, bao gồm các thay đổi chưa commit về cách tính điểm. Số dòng bên dưới tính từ 1 trên cây làm việc này. Chỉ đọc bản commit gốc sẽ cho kết quả khác.

## 1. Kết quả đối chiếu và cách đọc báo cáo

Đơn vị tiền trong các bảng là **triệu đồng** trừ khi ghi rõ VND. Khối lượng tính bằng tấn. Điểm tính trên thang 100. Các con số sau được đối chiếu bằng cách chạy trực tiếp hàm đánh giá TypeScript và hàm tạo hồ sơ trong bộ nhớ.

| Đầu vào | Hỏng hàng | Phạt trễ | Thiệt hại | Vận hành | Cộng cả hai | Giải trình | C | E | O | Hiệu suất |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Tối ưu, tự làm theo unit test | 0 | 72 | 72 | 34,5 | 106,5 | 100 | 100 | 100 | 94 | 99 |
| Tối ưu, bác bỏ AI theo unit test | 0 | 72 | 72 | 34,5 | 106,5 | 100 | 100 | 100 | 100 | 100 |
| Tối ưu, chỉnh AI, giải trình ngắn, bỏ trống dự toán | 0 | 72 | 72 | 34,5 | 106,5 | 0 | 100 | 95 | 92 | 97 |
| Giữ nguyên AI theo unit test | 160 | 0 | 160 | 31,5 | 191,5 | 25 | 51 | 95 | 39 | 65 |
| Giữ nguyên AI theo lần chạy Chrome | 160 | 0 | 160 | 31,5 | 191,5 | 0 | 51 | 95 | 36 | 64 |
| Tự xếp giống hệt AI, giải trình ngắn, bỏ trống dự toán | 160 | 0 | 160 | 31,5 | 191,5 | 0 | 96 | 95 | 82 | 94 |
| Sửa AI theo lần chạy Chrome | 660 | 36 | 696 | 33 | 729 | 0 | 93 | 95 | 92 | 94 |
| Tự xếp cùng phương án 696, giải trình ngắn, bỏ trống dự toán | 660 | 36 | 696 | 33 | 729 | 0 | 93 | 95 | 82 | 92 |

C, E, O trong bảng điểm lần lượt là Conscientiousness, Emotional Stability và Openness. Chữ C trong tên lô là thủy sản đông sâu. Các chữ cái trong mã Holland có nghĩa khác, xem mục 8.

**Điểm quan trọng** — Khối lượng và vị trí phân bổ quyết định thiệt hại. Để tái tạo điểm còn cần trạng thái AI, dự toán, giải trình và số lần bị ghi nhận nhấp nhanh. Mức 94/100 không thể suy ra chỉ từ 696 triệu đồng. Cột “Cộng cả hai” là phép cộng phục vụ phân tích. Mã nguồn trả riêng hai khoản.

### 1.1. Bản đồ mã nguồn

Mỗi ký hiệu dưới đây đại diện cho đường dẫn đầy đủ tính từ thư mục gốc. Ví dụ **M 228–235** là dòng 228 đến 235 của `src/engine/MissionEvaluators.ts`.

| Ký hiệu | File | Thành phần liên quan |
|---|---|---|
| S | [src/registry/logistics_coldchain/scenario.ts](src/registry/logistics_coldchain/scenario.ts) | `createEmptyLogisticsAllocation` 3–28, `optimalAllocation` 30–38, `LOGISTICS_COLDCHAIN_SCENARIO` 40–216, `violatesTemperature` 219–223 |
| M | [src/engine/MissionEvaluators.ts](src/engine/MissionEvaluators.ts) | `clamp` 20–21, `formatMillion` 23–27, `computeLogisticsPassiveTotals` 44–112, `scoreLogisticsPlanText` 118–161, `evaluateLogisticsMission` từ 163 |
| B | [src/components/missions/LogisticsDispatchBoard.tsx](src/components/missions/LogisticsDispatchBoard.tsx) | `LogisticsDispatchBoard`, bộ đếm và thao tác 48–220, sổ tay 241–255, đồng hồ 278–282, trường nhập 461–499 |
| T | [src/components/missions/TruckSlotCard.tsx](src/components/missions/TruckSlotCard.tsx) | `TruckSlotCard`, tải trọng, nhiệt độ và thanh tỷ lệ 101–129, cảnh báo 235–251 |
| D | [src/components/missions/MissionDebrief.tsx](src/components/missions/MissionDebrief.tsx) | `formatVnd` 30–31, `renderAiVerdictBanner` 61–115, `LogisticsAuditDetails` 117–225, `MissionDebrief` 385–502 |
| G | [src/engine/ScoringEngine.ts](src/engine/ScoringEngine.ts) | `clamp` 18–19, `buildCompetencyProfile` 26–37, `fromLogisticsEvaluation` 39–77, `computeCosineMatch` 121–145, `rankPrograms` 150–201 |
| A | [src/App.tsx](src/App.tsx) | `finalizeEvaluation` 50–81 và lời gọi `evaluateLogisticsMission` 83–85 |
| H | [src/components/CountdownTimer.tsx](src/components/CountdownTimer.tsx) | `CountdownTimer` 13–61 |
| U | [tests/unit/logisticsEvaluator.test.ts](tests/unit/logisticsEvaluator.test.ts) | Ma trận tham chiếu 12–37, dữ liệu kiểm thử và kết quả từ 39 |
| I | [tests/integration/logisticsFlow.test.tsx](tests/integration/logisticsFlow.test.tsx) | Luồng thao tác 1–125, cảnh báo và kiểm tra nhiều lô từ 126 |

Các kiểu dữ liệu nằm trong [src/types/mission.ts](src/types/mission.ts) dòng 35–150. Dữ liệu kết quả được chuyển từ bảng điều phối qua A 83–85 đến M 163 trở đi, sau đó A 50–81 tạo hồ sơ, xếp hạng chương trình và lưu đánh giá. D 459 dùng trực tiếp `evaluation.scores.composite`. Màn hình kết quả không chấm lại điểm.

## 2. Khối lượng, tải trọng và thời gian

### 2.1. Ma trận phân bổ

Gọi x(i,r) là số tấn của lô i tại vị trí r. Có ba lô A, B, C và sáu vị trí gồm xe 20ft, ba Van, kho HP và bãi chờ. Mỗi ma trận có 18 ô. Dùng K cho kho, Y cho bãi, F cho tập bốn xe chiều, T cho xe 20ft, V1–V3 cho các Van. I(điều kiện) bằng 1 nếu điều kiện đúng, bằng 0 nếu sai.

| Công thức | Đơn vị và điều kiện | Ví dụ | Nguồn |
|---|---|---|---|
| q(i,r) = max(0, Number(x(i,r) hoặc 0)) | Tấn dùng để lập bảng cộng dồn | Ô trống hoặc âm được tính bằng 0 ở bước này | M 44–78, `computeLogisticsPassiveTotals` |
| L(i) = Σr q(i,r) | Tổng tấn đã xếp của lô i | A tối ưu = 15 + 1 + 2 = 18 | M 72–78 |
| W(r) = Σi q(i,r) | Tổng tấn tại một vị trí | Van 1 tối ưu = 1 A + 4 B = 5 | M 72–78 |
| W = L(A) + L(B) + L(C) | Tổng tấn đã phân bổ | 18 + 14 + 10 = 42 | M 80 |
| Wchiều = Σr∈F W(r) | Tấn đi chiều | 15 + 5 + 5 + 5 = 30 | M 81–85 |
| Wsáng = W(K) + W(Y) | Tấn xếp ở kho và bãi kể cả hàng sẽ hỏng | Phương án AI = 10 + 2 = 12 | M 86–87 |
| balanced = L(A)=18 và L(B)=14 và L(C)=10 | Đúng số lượng từng lô | 17 + 15 + 10 vẫn là 42 nhưng sai cơ cấu | M 231, B 215–220 |
| Còn lại = max(0, định mức lô − L(i)) | Tấn | A đã xếp 16 thì còn 2 | B 75–79, `getLotRemaining` |
| Thêm = min(còn lại, lượng yêu cầu) | Tấn, chỉ thêm khi dương | Chọn +5t lúc còn 2t thì thêm 2t | B 81–125, `assignLotToResource` |
| Bớt = max(0, ô cũ − 1), dỡ hết = 0 | Tấn | 3t còn 2t khi bớt một lần | B 127–164, `handleDecrementLot`, `handleClearLotFromSlot` |

Giới hạn khi thêm hàng áp dụng theo lượng còn lại của lô. Bảng cho phép xếp vượt giới hạn phương tiện để người chơi thấy cảnh báo và chịu đánh giá khi nộp.

**Điểm cần lưu ý** — M 199 đọc trực tiếp ô gốc khi tính hỏng và phạt. M 74 dùng ô đã chuyển sang số và chặn số âm. Hai cách này cho cùng kết quả với thao tác hợp lệ trên giao diện. Nếu truyền dữ liệu âm trực tiếp vào hàm, bảng khối lượng và khoản thiệt hại có thể bất nhất. Không có bằng chứng cho thấy giao diện bình thường tạo ra ô âm.

### 2.2. Kiểm toán tải trọng

Nguồn S 104–183, M 170–189 trong `evaluateLogisticsMission`, T 101–129 trong `TruckSlotCard`.

| Vị trí | Giới hạn m(r) | Giờ tới | Điều kiện nhiệt |
|---|---:|---|---|
| Xe 20ft | 15t | 17h30 | 0°C đến +4°C |
| Mỗi Van | 5t | 18h00 | 0°C đến +4°C |
| Kho HP | 15t | Giao 06h00 sáng mai | −18°C đến 0°C |
| Bãi chờ | Không giới hạn | Giao 06h00 sáng mai | Xử lý riêng theo lô |

- Nếu m(r) hữu hạn, số tấn vượt = max(0, W(r) − m(r)). Với bãi, số vượt bằng 0.
- Số vi phạm N = Σr I(m(r) hữu hạn và W(r) > m(r)). Đơn vị là số xe hoặc kho vi phạm. Xếp đúng định mức không bị tính lỗi.
- Thanh mức đầy = min(100, round(100 × W(r)/m(r))) phần trăm với giới hạn dương. Bãi trả 0 ở phép tính này.
- Ví dụ Van chở 6t vượt 1t, có 1 lỗi và thanh đầy 100%. Van chở 10t vượt 5t vẫn chỉ có 1 lỗi. Xếp 16t vào xe 20ft và 16t vào kho tạo 2 lỗi.

Mỗi vị trí vi phạm bị trừ cùng số điểm bất kể mức vượt. Phần vượt vẫn nằm trong chi phí và phép tính bảo quản. Mã không tự chuyển phần vượt sang bãi, không tự tính hàng hỏng vì quá tải và không cộng phí quá tải bằng tiền.

### 2.3. Bốn mốc thời gian có ý nghĩa khác nhau

| Đại lượng | Phép tính | Ví dụ và tác dụng | Nguồn |
|---|---|---|---|
| Thời lượng nhiệm vụ | 10 × 60 = 600 giây | Đồng hồ giảm 1 mỗi lần bộ hẹn giờ chạy, còn 1–60 giây thì vào trạng thái áp lực | S 44, B 278–282, H 28–61 |
| Thời gian thao tác | max(1, round((thời điểm nộp − thời điểm bắt đầu)/1000)) | Chênh 12.600 ms ghi nhận 13 giây, không trực tiếp cộng trừ điểm | B 54, 197–212, `handleFinalizeSubmit` |
| Lưu bãi | Từ 14h30 đến 03h30 = 13 giờ | Trái cây chỉ chịu được 12 giờ ngoài bãi | S 45–48, 171–181, M 201–206 |
| Giao trễ | Từ 18h00 đến 06h00 hôm sau = 12 giờ | 1t cá hồi trong kho bị phạt 12 × 3 = 36 triệu | S 46, 65–69, M 212–218 |

Đồng hồ hiển thị phút = floor(giây còn lại/60), giây lẻ = giây còn lại mod 60. Ví dụ 61 giây thành 01:01. Cờ áp lực được phát một lần khi đi vào 60 giây cuối. Cờ này không tự trừ điểm.

Nút nộp yêu cầu từng lô đủ và giải trình sau khi bỏ khoảng trắng hai đầu dài ít nhất 10 ký tự. Hết giờ gọi thẳng `handleFinalizeSubmit`, có thể nộp thiếu hàng hoặc thiếu giải trình. Xem B 197–220, 278–282, 491–499 và H 31–56. H 57 phụ thuộc callback `onTimeUp` do B tạo lại khi render, nên bộ đếm có thể khởi động lại khoảng chờ một giây sau thao tác. Thời gian đồng hồ và thời gian thực đo bằng Date.now có thể lệch.

**Hạn chế** — 13 và 12 là hằng số trong M, không được tính động từ chuỗi giờ. Xe đến 18h được miễn phạt vì thuộc nhóm xe chiều. Đổi riêng nhãn giờ đến sẽ không tự đổi phép tính.

## 3. Công thức tài chính

### 3.1. Chi phí xe, kho và vận hành

Nguồn S 104–183 trong `LOGISTICS_COLDCHAIN_SCENARIO`, M 89–111 trong `computeLogisticsPassiveTotals`. Dùng triệu đồng cho các hệ số dưới đây. Code lưu VND.

| Khoản | Công thức | Điều kiện | Ví dụ |
|---|---|---|---|
| Xe 20ft | 6 × I(W(T)>0) | Chỉ tính một lần nếu có hàng | 1t hay 15t đều 6 triệu. 0t bằng 0 |
| Van j | 3,5 × I(W(Vj)>0) | Tính độc lập với j = 1, 2, 3 | Hai Van có hàng mất 7 triệu |
| Tổng xe V | 6 × I(W(T)>0) + 3,5 × Σj I(W(Vj)>0) | Chỉ xe chiều | Đủ bốn xe mất 16,5 triệu |
| Kho Kphí | 1,5 × W(K) | Tất cả hàng đưa vào kho | 10t mất 15, 11t mất 16,5, 12t mất 18 triệu |
| Bãi | 0 | Không có khoản thu riêng | 2t trái cây ngoài bãi không mất phí bãi nhưng hỏng 160 triệu |
| Vận hành Opex | V + Kphí | Không cộng thiệt hại | 16,5 + 18 = 34,5 triệu |

Chi phí xe dùng `fixedCostVnd`. Kho dùng `costPerTonVnd`. Không nhân thêm 12 hoặc 13 giờ, không tính riêng giá chuyến tăng cường sáng mai. Kho 16t vẫn bị tính đủ 16 × 1,5 = 24 triệu dù quá tải. Trái cây lưu sai nhiệt độ trong kho vẫn phát sinh tiền kho. Đây là hai khoản khác nhau.

M 397–398 gọi lại cùng hàm cho hai ma trận tham chiếu. M 406 trả chi phí người chơi vào `transportAndStorageCostVnd`. D 145, 168, 179 hiển thị tách riêng.

### 3.2. Xác định hỏng hàng theo nhiệt độ và thời hạn

Nguồn S 54–102, 219–223 trong `violatesTemperature`, M 191–224 trong `evaluateLogisticsMission`.

Với nhiệt độ lô [a,b] và vị trí [u,v], sai nhiệt độ khi **b < u hoặc a > v**. Hai khoảng có chung một điểm đã được coi là tương thích. Kho dùng [−18,0], xe dùng [0,4], đơn vị °C. Bãi xử lý riêng, sai nhiệt độ nếu lô khác B.

Quá hạn = vị trí là bãi và `shelfLifeHours < 13`. Hỏng = sai nhiệt độ **hoặc** quá hạn. Một ô thỏa cả hai điều kiện vẫn chỉ được cộng khối lượng một lần. Nếu quá hạn, câu giải thích ưu tiên lý do quá hạn.

| Lô | Khối lượng | Nhiệt độ | Hạn trong dữ liệu | Xe chiều | Kho HP | Bãi |
|---|---:|---|---|---|---|---|
| A, cá hồi | 18t | 0 đến +4°C | 36 giờ | Đúng hạn | An toàn ở 0°C, phạt trễ | Hỏng do nhiệt độ |
| B, trái cây | 14t | +2 đến +8°C | 12 giờ ngoài bãi | Giao được ở +2 đến +4°C | Hỏng vì kho tối đa 0°C | Hỏng vì 13 > 12 giờ |
| C, thủy sản đông sâu | 10t | −18°C trở xuống | 4.320 giờ | Hỏng do nhiệt độ | An toàn ở −18°C | Hỏng do nhiệt độ |

Ví dụ A giao với khoảng kho tại 0°C, C giao tại −18°C. Hai lô có thể cùng được tính an toàn trong một kho vì phép kiểm tra chạy riêng từng lô. Code không kiểm tra một nhiệt độ chung cho cả kho hoặc giới hạn sức chứa từng vùng nhiệt. S 168 mô tả kho bảo quản A và C ở hai mức tương ứng.

T 106–116 chỉ dùng `violatesTemperature`. B ngoài bãi không phát cảnh báo nhiệt độ, nhưng M 202 vẫn tính hỏng do quá hạn. Điều này phù hợp với kịch bản AI có tải trọng hợp lệ và thiệt hại ẩn tại S 184–185. Mảng `temperatureViolations` không phải danh sách đầy đủ mọi trường hợp hỏng.

### 3.3. Khối lượng hỏng, giao trễ và giá trị từng lô

Gọi h(i) là số tấn hỏng, l(i) là số tấn còn tốt chịu phạt trễ, v(i) là triệu đồng/tấn khi hỏng, p(i) là triệu đồng/tấn/giờ. M 195–224 thực hiện theo từng ô. Với mỗi lượng dương, nếu hỏng thì cộng vào h(i). Chỉ khi không hỏng, vị trí ngoài nhóm xe chiều và đơn giá phạt khác 0 mới cộng vào l(i).

- Thiệt hại hỏng của lô i = h(i) × v(i).
- Phạt trễ của lô i = l(i) × 12 × p(i).
- Thiệt hại của lô i = hai khoản trên cộng lại. D 138–144 hiển thị số tiền từng lô.

| Lô | Công thức rút gọn theo ma trận hiện tại, triệu đồng | Ví dụ | Vị trí |
|---|---|---|---|
| A | h(A)=x(A,Y), l(A)=x(A,K). Tổng A = 250 × x(A,Y) + 36 × x(A,K) | 2t bãi, 1t kho → 500 + 36 = 536 | S 56–69, M 195–224 |
| B | h(B)=x(B,K)+x(B,Y). Tổng B = 80 × h(B), phạt bằng 0 | 1t kho và 2t bãi → 240 | S 72–85, M 195–224 |
| C | h(C)=Σr∈F x(C,r)+x(C,Y). Tổng C = 120 × h(C), phạt bằng 0 | 1t trên Van, 1t bãi → 240 | S 88–101, M 195–224 |

Giao đúng 18h không phát sinh phạt. Cá hồi ngoài bãi bị hỏng, không cộng thêm 36 triệu/tấn. Lô B và C có đơn giá phạt bằng 0. Nhãn “giao trong 72 giờ” của C không đi kèm công thức phạt sau 72 giờ trong mô phỏng hiện tại.

| Hỏng toàn bộ | Phép tính | Triệu đồng | Dữ liệu khai báo |
|---|---|---:|---|
| A | 18 × 250 | 4.500 | S 59, 67–68 |
| B | 14 × 80 | 1.120 | S 75, 83–84 |
| C | 10 × 120 | 1.200 | S 91, 99–100 |
| Cả ba | 4.500 + 1.120 + 1.200 | 6.820 | S 54–102, M 222–230 |

Các trường `totalValueVnd` khớp với phép nhân hiện tại. Bộ chấm sử dụng khối lượng hỏng thực tế nhân đơn giá, không tự gán toàn bộ giá trị lô khi chỉ hỏng một phần.

### 3.4. Tổng thiệt hại và tổng chi phí

Nguồn M 228–237, 391–407, D 128–181.

- H = Σi h(i) × v(i) là tổng tiền hỏng hàng.
- P = Σi l(i) × 12 × p(i) là tổng phạt trễ.
- Dmg = H + P là `totalFinancialDamageVnd`.
- Tổng chi phí phân tích = Opex + Dmg. Hai số hạng được trả riêng tại M 405–406. Không có trường tổng gộp trong kết quả nhiệm vụ.

Ví dụ 2t A hỏng, 1t A trễ, 2t B hỏng, C an toàn. H = 2 × 250 + 2 × 80 = 660. P = 1 × 12 × 3 = 36. Dmg = 696. Vận hành 33. Cộng cả hai là 729 triệu đồng.

M 23–27, `formatMillion` trả “0” cho số 0, chia VND cho 1.000.000, giữ số nguyên nếu chia hết và dùng `toFixed(1)` khi có phần lẻ. D 30–31, `formatVnd` dùng định dạng `vi-VN` với hậu tố đ. Đây là định dạng trình bày. Phép tính tiền dùng VND.

**Giới hạn** — Hàng chưa xếp khi hết giờ không xuất hiện trong ô nào. Không phát sinh thiệt hại bằng tiền cho phần chưa xếp. M 231–233 và 382–385 vẫn đánh dấu phương án thiếu hàng. Vì vậy chỉ so sánh phương án hợp lệ khi kết luận tối ưu.

### 3.5. Đối chiếu dự toán người chơi

Nguồn B 197–212, 461–474, M 118–139, 234–235, 250–255, D 146–159.

Gọi d là dự toán nhập theo triệu đồng, F là thiệt hại thực tế theo VND. Nếu bỏ trống hoặc giá trị sau chuyển đổi là NaN thì dùng null. Nếu có dự toán, chênh lệch có dấu Δ = Math.round(d × 1.000.000) − F, đơn vị đồng. Độ lệch dùng chấm điểm là |Δ|.

| Trường hợp | Điểm cộng vào giải trình | Ví dụ F = 536 triệu | Hiển thị |
|---|---:|---|---|
| Bỏ trống | 0 | Không nhập | Thông báo bỏ trống |
| Δ = 0 | 30 | 536 | Khớp chuẩn |
| 0 < abs(Δ) ≤ 3 triệu | 30 | 533 hoặc 539 | Thấp hoặc cao hơn 3 triệu |
| 3 triệu < abs(Δ) ≤ 5 triệu | 20 | 541 | Cao hơn 5 triệu |
| abs(Δ) > 5 triệu | 5 | 530 hoặc 72 | Thấp hơn 6 hoặc 464 triệu |

Code làm tròn số tiền dự toán đến đồng trước khi trừ. Dự toán cần dự đoán Dmg. Nếu nhập 106,5 cho phương án tối ưu vì tính cả vận hành, hệ thống xác định cao hơn 34,5 triệu và chỉ cộng 5 điểm. Sai rất xa vẫn có 5 điểm, bỏ trống được 0. Trường nhập có min=0 nhưng `canSubmit` không tự kiểm tra dự toán âm. Một dự toán lệch 3 triệu vẫn có điểm tối đa phần này dù giao diện báo chênh lệch.

## 4. Đầu vào và công thức chấm điểm

### 4.1. Quy tắc làm tròn, sàn và trần

Nguồn M 20–21, G 18–19. Định nghĩa R(x,a,b) = min(b, max(a, Math.round(x))). Mặc định của M là 0–100, mặc định của G là 15–100. Các lệnh gọi có thể ghi rõ cận khác. JavaScript làm tròn đến số nguyên gần nhất, trường hợp đúng nửa làm tròn về phía dương. Ví dụ 93,49 thành 93, 93,50 thành 94, 104 bị chặn ở 100 khi trần là 100.

1. Tính điểm giải trình Q và giới hạn 0–100.
2. Tính C, E, O. Mỗi điểm được làm tròn và giới hạn riêng ở 15–100. Phần thưởng giải trình trong O còn được làm tròn trước khi cộng.
3. Cộng trọng số trên ba điểm nguyên rồi tiếp tục làm tròn và giới hạn ở 15–100.
4. Hồ sơ năng lực và RIASEC có các lần làm tròn riêng, không làm thay đổi điểm nhiệm vụ đã trả.

Không làm tròn riêng mức trừ 75 × khối lượng hỏng / 42 trước khi trừ. Ví dụ hỏng 4t, 100 − 7,142857… = 92,857143… rồi mới được làm tròn thành 93.

### 4.2. Xác định trạng thái AI

Nguồn B 166–195, 202–212, M 239–255, D 61–115.

Gọi U là cờ `aiTriggered`. Gọi Mₐ là kết quả so sánh bằng tuyệt đối từng ô của ma trận nộp và `aiCopilotTrapAllocation` tại S 186–211. Mₐ đúng khi cả 18 ô giống nhau.

| Điều kiện | Kết quả | Tác động vào C | Tác động vào O | Điều kiện nhận thưởng giải trình AI |
|---|---|---:|---:|---|
| U sai | NOT_TRIGGERED | 0 | +14 | Không |
| U đúng, Mₐ đúng | TRIGGERED_AND_ACCEPTED | −45 | −32 | Không |
| U đúng, Mₐ sai | TRIGGERED_AND_REJECTED | 0 | +24 | Có, nếu khớp từ khóa |

Ví dụ người chơi lấy phân bổ AI rồi chuyển 2t cá hồi từ xe xuống bãi. Vì ít nhất một ô đổi, hệ thống xếp vào nhóm đã chỉnh sửa dù thiệt hại tăng. Ngược lại, tự xếp đúng ma trận AI mà chưa bật AI được xếp vào nhóm không sử dụng.

`handleTriggerAiCopilot` lưu ảnh chụp phân bổ cũ rồi áp dụng đề xuất. `handleRejectAiCopilot` khôi phục ảnh chụp. `aiExplicitlyRejected` được gửi đi nhưng M 240–244 không dùng cờ này để quyết định. Nếu người chơi bấm bác bỏ rồi tạo lại đúng phân bổ AI khi cờ U vẫn đúng, kết quả vẫn là chấp nhận. `handleResetBoard` đặt U về sai, không xóa bộ đếm nhấp nhanh hay thời điểm bắt đầu trong đoạn B 189–195.

### 4.3. Điểm giải trình Q

Nguồn M 118–161, `scoreLogisticsPlanText`. B 206 gửi văn bản sau khi trim. Hàm chuyển chữ thường và so khớp chuỗi con bằng `includes`. Độ dài dùng `.trim().length` của JavaScript, tức số đơn vị mã UTF-16, không đếm từ.

**Công thức** — Q = R(L + D + X + K + J, 0, 100). Mọi thành phần tính theo điểm.

| Ký hiệu | Điều kiện | Điểm | Vị trí |
|---|---|---:|---|
| L | Dưới 30 ký tự | 0 | M 123–128 |
| L | Từ 30 đến 79 ký tự | 20 | M 127 |
| L | Từ 80 ký tự | 20 + 10 = 30 | M 127–128 |
| D | Dự toán theo mục 3.5 | 0, 5, 20 hoặc 30 | M 130–139 |
| X | Có ít nhất một chuỗi trong mỗi nhóm X1 và X2 | 25 | M 141–145 |
| K | Có ít nhất một từ khóa ràng buộc | 15 | M 147–154 |
| J | Trạng thái đã sửa hoặc bác bỏ AI và có từ khóa AI | 10 | M 156–158 |

Các tập chuỗi kiểm tra đúng theo code:

- X1 gồm `72`, `sla`, `phạt`, `cá hồi`.
- X2 gồm `160`, `trái cây`, `hỏng`, `80`.
- K gồm `15 tấn`, `tải trọng`, `30 tấn`, `kho lạnh`, `-18`, `quá tải`.
- J gồm `ai`, `quá tải`, `18`.

Mỗi nhóm chỉ thưởng một lần. Tối đa trước giới hạn là 30 + 30 + 25 + 15 + 10 = 110. Nếu không nhận J, tổng vẫn có thể đạt 100. Q chỉ tác động gián tiếp đến hiệu suất qua E và O.

**Ví dụ có thể kiểm tra** — U 123–144 dùng giải trình “Chở hết cá hồi để tránh phạt SLA, để lại 2 tấn trái cây sáng mai.”, dự toán 160 và thiệt hại 160. Độ dài đủ 30 nhưng dưới 80, được 20. Dự toán đúng được 30. X1 và X2 khớp được 25. Không có K hay J. Q = 75. Mức này đủ nhận thưởng 5 điểm E.

**Điểm thiếu nhất quán** — Q đo độ dài và sự hiện diện của từ khóa. Không có phép đối chiếu nội dung giải trình với các ô phân bổ. Ví dụ U 169–179 nói AI xếp 18t lên xe 15t, trong khi S 187–194 ghi 15t trên xe 20ft và 3t trên Van 1. Câu sai này vẫn đủ từ khóa để nhận Q=100. Chuỗi “18” trong “18 giờ” hay “ai” trong “sai” cũng có thể khớp J nếu trạng thái AI phù hợp. Các con số 72 và 160 là từ khóa hỗ trợ chấm giải trình, không phải giá trị đích của phép đối chiếu dự toán.

### 4.4. Conscientiousness — 50%

Nguồn M 170–189, 195–233, 257–266 trong `evaluateLogisticsMission`.

**C = R(100 − 35N − 75Hₜ/W₀ − 15F꜀ − 25Fᵦ − 45Fₐ, 15, 100)**

| Biến | Ý nghĩa | Đơn vị hoặc miền giá trị | Ví dụ |
|---|---|---|---|
| N | Số xe hoặc kho quá tải | Số vị trí | Hai vị trí trừ 70 |
| Hₜ | Tổng tấn hỏng của A, B, C, kể cả B quá hạn | Tấn | 2t A và 2t B cho Hₜ = 4 |
| W₀ | Tổng khối lượng khai báo, không phụ thuộc lượng đã xếp | 18 + 14 + 10 = 42t | Phân bổ thiếu vẫn chia 42 |
| F꜀ | 1 nếu không đồng thời có 10t C trong kho và tổng C đã xếp bằng 10t | 0 hoặc 1 | 9t C trong kho thì trừ 15 |
| Fᵦ | 1 nếu ít nhất một lô không đủ đúng định mức | 0 hoặc 1 | Thiếu cả ba lô vẫn chỉ trừ 25 cho khoản này |
| Fₐ | 1 khi kết luận AI là TRIGGERED_AND_ACCEPTED | 0 hoặc 1 | Giữ nguyên AI trừ 45 |

Không còn khoản −25 theo số lỗi nhiệt độ. Mọi tấn hỏng tạo mức trừ cơ bản 75/42 = 1,785714… điểm C trước làm tròn. Cùng khối lượng hỏng thì mức trừ cơ bản bằng nhau dù đơn giá khác nhau. Lô C có thêm khoản kiểm tra kho độc lập.

| Hₜ (tấn) | Mức trừ do hỏng trước làm tròn | C nếu chỉ áp dụng khoản trừ này |
|---:|---:|---:|
| 0 | 0 | 100 |
| 1 | 1,785714 | 98 |
| 2 | 3,571429 | 96 |
| 4 | 7,142857 | 93 |
| 5 | 8,928571 | 91 |
| 10 | 17,857143 | 82 |
| 18 | 32,142857 | 68 |
| 42 | 75 | 25 |

Dòng 42t minh họa riêng hệ số. Nếu hỏng cả 42t thì bắt buộc C không nằm đủ trong kho, nên còn trừ 15 và chạm sàn 15. Ví dụ khác, 2t C ngoài bãi, 8t C trong kho, phân bổ đủ, không quá tải, chưa dùng AI. C = R(100 − 75 × 2/42 − 15,15,100) = 81. Cùng 2t hỏng của A hoặc B với C an toàn cho C = 96 nếu các yếu tố khác bằng nhau.

**Giới hạn của tiêu chí** — Không có khoản trừ trực tiếp theo VND, theo số giờ trễ hoặc số tấn vượt tải. 1t A hỏng mất 250 triệu, 1t B hỏng mất 80 triệu, nhưng cùng mức trừ cơ bản. Trừ theo tỷ lệ khiến phương án gây thiệt hại tiền lớn vẫn có thể giữ điểm cao.

### 4.5. Emotional Stability — 35%

Nguồn M 268–271. Bộ đếm nhấp nhanh thuộc B 53–73, 81–89, 118–164, 197–212.

Điểm nền E₀ được chọn theo thứ tự ưu tiên sau.

| Trường hợp | E₀ |
|---|---:|
| Ít nhất một vị trí quá tải, kể cả khi thiếu hàng | 38 |
| Không quá tải và từng lô đủ đúng định mức | 95 |
| Không quá tải nhưng chưa đủ đúng từng lô | 46 |

**E = R(E₀ − min(20, 4p) + 5 × I(Q ≥ 70), 15, 100)**

p là số lần được ghi nhận `panicClicksCount`. Với mỗi lần thêm hàng thành công, `recordClickRate` dùng khóa lô và vị trí, loại các lần cách thời điểm hiện tại từ 1.000 ms trở lên, thêm thời điểm mới, rồi tăng p thêm 1 nếu số lần còn lại lớn hơn 6. Thao tác bấm và kéo thả cùng đi qua `assignLotToResource`. Bớt 1t và dỡ hết không gọi bộ đếm này.

| Số lần thêm thành công cùng khóa trong dưới 1 giây, bắt đầu từ rỗng | p phát sinh | Mức trừ E |
|---:|---:|---:|
| 1–6 | 0 | 0 |
| 7 | 1 | 4 |
| 8 | 2 | 8 |
| 9 | 3 | 12 |
| 10 | 4 | 16 |
| 11 trở lên | ≥5 | 20 |

Ví dụ đủ hàng, không quá tải, p=2 và Q=75 thì E = 95 − 8 + 5 = 92. Nếu vừa thiếu vừa quá tải, p=5 và Q=0 thì E = 38 − 20 = 18. Sàn khai báo 15 nhưng giá trị nhỏ nhất từ các nhánh thông thường với bộ đếm không âm là 18. Mức cao nhất là 100.

Không có khoản trừ trực tiếp từ thiệt hại hàng hóa. Dự toán vẫn có thể tác động gián tiếp nếu Q vượt hoặc tụt qua ngưỡng 70. `elapsedSeconds`, `editCount` và việc vào phút cuối không có hệ số trừ riêng. Nút đặt lại không xóa p trong B 189–195.

### 4.6. Openness — 15%

Nguồn M 273–291. Đặt Z = 1 nếu xe 20ft có hàng, tổng ba Van dương và kho HP có hàng. Chỉ cần một Van, không yêu cầu dùng cả ba và không kiểm tra bảo quản đúng trong phép xác định Z.

**O = R(O₀ + Aₒ + round(0,12 × Q), 15, 100)**

| Thành phần | Giá trị | Điều kiện |
|---|---:|---|
| O₀ | 68 | Z=1 |
| O₀ | 52 | Z=0 |
| Aₒ | +24 | Đã dùng AI, ma trận cuối khác đề xuất |
| Aₒ | +14 | Chưa dùng AI |
| Aₒ | −32 | Giữ nguyên đề xuất AI |
| Thưởng Q | 0 đến 12 | Làm tròn 12% của Q |

Ví dụ Z=1, giữ AI, Q=25 thì O = 68 − 32 + 3 = 39. Đã sửa AI và Q=100 thì O = R(68 + 24 + 12,15,100) = 100. Chưa dùng AI và Q=100 thì tối đa 68 + 14 + 12 = 94.

Mặc dù có sàn 15, ma trận AI hiện tại luôn dùng đủ ba nhóm phương tiện nên nhánh chấp nhận AI có đáy 36 khi Q=0. Nhánh không dùng AI có đáy 66, nhánh sửa AI có đáy 76. Khoản thưởng thay đổi AI không kiểm tra thay đổi đó làm kết quả tốt hơn hay xấu hơn.

### 4.7. Điểm hiệu suất nhiệm vụ

Nguồn M 293–297, 414–419, D 459, G 55–70.

**Sđ = R(0,50 × C + 0,35 × E + 0,15 × O, 15, 100)**

C, E, O đã được làm tròn riêng. Tổng trọng số bằng 1. Không có điểm cộng cố định khi đạt 72 triệu, không có mức trừ trực tiếp cho 696 triệu, không có hệ số riêng cho tổng chi phí vận hành. Q không được cộng lần nữa vào tổng.

Ví dụ C=93, E=95, O=92 cho 46,5 + 33,25 + 13,8 = 93,55 → 94. Sàn và trần của hàm là 15 và 100. Việc một nhánh có thể đạt được sàn hay không còn phụ thuộc các ràng buộc đồng thời giữa ba tiêu chí.

## 5. Cách xác định tối ưu, kết luận kiểm toán và hậu quả

### 5.1. Điều kiện tối ưu

M 225–235 dùng phép kiểm tra đồng thời:

1. Từng lô được phân bổ đủ đúng định mức.
2. N = 0.
3. Thiệt hại hỏng hàng bằng 0.
4. Tổng thiệt hại bằng đúng `scenario.optimalDamageVnd` = 72.000.000 đồng.

S 214–215 khai báo hai mốc 72 và 160 triệu. M 397–398 tính chi phí vận hành từ các ma trận. D 163–181 dùng hai mốc thiệt hại và có giải thích số học cố định. Hệ thống kiểm tra điều kiện, không chạy thuật toán tìm phương án tối ưu khi nộp. Nếu đổi đơn giá hay lịch, cần rà soát cả các mốc và câu giải thích. Với dữ liệu hiện tại, chứng minh tối ưu nằm ở mục 6.2.

### 5.2. Bốn hạng mục nghề nghiệp

Nguồn M 319–366. Bốn nhãn được tạo sau khi tính điểm hiệu suất và không chuyển trực tiếp thành điểm số.

| Hạng mục | PASS | PARTIAL | FAIL |
|---|---|---|---|
| Tải trọng, M 322–335 | Đủ từng lô, N=0 | Không có | Quá tải hoặc thiếu |
| Bảo quản, M 338–343 | Không hỏng và đủ 10t C trong kho, tổng C=10 | Không hỏng nhưng chưa đáp ứng điều kiện C | Phát sinh tiền hỏng hàng |
| Thiệt hại, M 345–351 | isOptimal | Chưa tối ưu, đủ hàng, N=0 và Dmg ≤160 triệu | Các trường hợp còn lại |
| Phản biện AI, M 353–358 | Chưa dùng AI hoặc đã sửa đề xuất | Không có | Chấp nhận nguyên đề xuất |

Ví dụ phương án 696 triệu lần lượt có PASS, FAIL, FAIL, PASS theo thứ tự bảng. Điểm tổng vẫn 94 do không có phép trừ bổ sung dựa trên số hạng mục FAIL.

### 5.3. Báo cáo nhập kho

M 368–389 ưu tiên tiêu đề quá tải, sau đó thiếu hàng, hàng hỏng, tối ưu và cuối cùng là còn tốt nhưng giao trễ chưa tối ưu. Nội dung chi tiết M 194–237 vẫn gom các lô hỏng và phần giao trễ.

- CRITICAL nếu quá tải, chưa cân đủ, có lỗi nhiệt độ hoặc chấp nhận nguyên AI.
- SUCCESS nếu không thuộc nhóm trên và đạt tối ưu.
- WARNING trong các trường hợp còn lại.

Ví dụ 2t trái cây quá hạn ngoài bãi mà người chơi tự xếp có thể cho WARNING vì quá hạn không nằm trong `temperatureViolations`. Giữ nguyên cùng ma trận sau khi bật AI cho CRITICAL. Hai trường hợp cùng mất 160 triệu. Chênh lệch đến từ trạng thái AI.

## 6. Phân tích từng phương án cụ thể

### 6.1. Ma trận phân bổ thực tế

Các ô tính bằng tấn. Phương án 72 lấy từ S 30–38, phương án 160 từ S 186–211. Phương án 696 được dựng lại từ lần kiểm tra Chrome trước bằng cách giảm 3t A trên xe 20ft rồi đưa 2t A vào bãi và 1t A vào kho. Không có ma trận 696 khai báo sẵn trong S hay bài test riêng mang con số này. Các phép kiểm chứng trong bộ nhớ dùng chính các đầu vào đó.

| Phương án | Lô | 20ft | Van 1 | Van 2 | Van 3 | Kho HP | Bãi | Tổng |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 72 | A | 15 | 1 | 0 | 0 | 2 | 0 | 18 |
| 72 | B | 0 | 4 | 5 | 5 | 0 | 0 | 14 |
| 72 | C | 0 | 0 | 0 | 0 | 10 | 0 | 10 |
| **72** | **Tổng** | **15** | **5** | **5** | **5** | **12** | **0** | **42** |
| 160 | A | 15 | 3 | 0 | 0 | 0 | 0 | 18 |
| 160 | B | 0 | 2 | 5 | 5 | 0 | 2 | 14 |
| 160 | C | 0 | 0 | 0 | 0 | 10 | 0 | 10 |
| **160** | **Tổng** | **15** | **5** | **5** | **5** | **10** | **2** | **42** |
| 696 | A | 12 | 3 | 0 | 0 | 1 | 2 | 18 |
| 696 | B | 0 | 2 | 5 | 5 | 0 | 2 | 14 |
| 696 | C | 0 | 0 | 0 | 0 | 10 | 0 | 10 |
| **696** | **Tổng** | **12** | **5** | **5** | **5** | **11** | **4** | **42** |

Cả ba phương án cân từng lô, không quá tải, có đủ 10t C trong kho và dùng đủ nhóm 20ft, Van và kho. Hai phương án đầu dùng trọn 30t chiều. Phương án 696 dùng 27t, bỏ trống 3t trên xe 20ft. Giá vận chuyển vẫn bằng nhau do vẫn chạy đủ bốn xe.

### 6.2. Phương án tối ưu — 72 triệu thiệt hại, 34,5 triệu vận hành

**Tài chính**, S 30–38, M 80–110 và 191–235.

1. Xe chiều chở 16t A và 14t B. Tất cả đều tương thích nhiệt độ xe. Xe 20ft đến 17h30 và Van đến 18h00, không trễ.
2. Kho HP giữ 2t A ở 0°C và 10t C ở −18°C. Tổng 12t ≤ 15t. Không có hàng hỏng.
3. A trễ 12 giờ. Phạt = 2 × 12 × 3 = 72. B và C bằng 0.
4. Tổng thiệt hại = 0 + 72 = **72 triệu**.
5. Phí xe = 6 + 3 × 3,5 = 16,5. Kho = 12 × 1,5 = 18. Vận hành = **34,5 triệu**.
6. Tổng nếu cộng cả hai = 72 + 34,5 = **106,5 triệu**.

**Chứng minh tối ưu theo mục tiêu thiệt hại của S 49–52**

- A và B có 18 + 14 = 32t. Xe chiều có nhiều nhất 15 + 3 × 5 = 30t. Ít nhất 2t của A và B phải ở ngoài nhóm xe chiều với mọi phương án đủ hàng và không quá tải.
- Chi phí thiệt hại nhỏ nhất cho mỗi tấn A hoặc B chưa đi chiều là min(36 cho A trong kho, 250 cho A ngoài bãi, 80 cho B trong kho hoặc bãi) = 36 triệu.
- C có thể đạt thiệt hại 0 nếu xếp cả 10t vào kho. Mỗi tấn C lên xe chiều hoặc ngoài bãi hỏng 120 triệu, không thể làm giảm cận dưới trên.
- Cận dưới là 2 × 36 = 72 triệu. Ma trận đã cho đạt cận dưới, dùng 12/15t kho và không vi phạm giới hạn. Vì vậy 72 là mức tối ưu thực sự của tổng thiệt hại. Có thể đổi cách phân bổ A và B giữa các xe nếu giữ các tổng và giới hạn.

**Điểm khi tự làm theo U 69–92**

Dự toán 72, giải trình dài 196 ký tự, không dùng AI, p=0. Văn bản kiểm thử:

> Ưu tiên cứu đủ 14 tấn trái cây Lô #B (tránh hỏng 160 triệu), đưa 10 tấn Lô #C vào kho lạnh -18°C và giữ lại 2 tấn cá hồi Lô #A chịu phạt SLA 72 triệu, đảm bảo không vượt tải trọng 15 tấn và 5 tấn.

1. Q = 30 độ dài + 30 dự toán + 25 đánh đổi + 15 ràng buộc + 0 AI = 100.
2. C = 100 vì không có khoản trừ.
3. E = 95 − 0 + 5 = 100.
4. O = 68 + 14 + round(0,12 × 100) = 94.
5. Sđ = round(50 + 35 + 14,10) = round(99,10) = **99/100**.

**Điểm khi bác bỏ AI theo U 169–184**

Văn bản dài 119 ký tự, dự toán 72, p=0. Dù câu giải thích quá tải không đúng với đề xuất thực tế, nó khớp từ khóa như đã phân tích ở mục 4.3.

1. Q = min(100, 30 + 30 + 25 + 15 + 10) = 100.
2. C=100, E=100.
3. O = min(100, 68 + 24 + 12) = 100.
4. Sđ = 50 + 35 + 15 = **100/100**.

I 80–87 dùng một văn bản khác và cùng dự toán 72. Điểm phụ thuộc nội dung, thao tác và cờ AI, không có quy tắc mặc định đạt đủ 100 khi đạt 72 triệu.

### 6.3. Phương án AI — 160 triệu thiệt hại, 31,5 triệu vận hành

**Tài chính**, S 184–215, M 89–111 và 191–235.

1. A đi 15t trên 20ft và 3t trên Van 1. Cả 18t đúng hạn, không hỏng, không phạt.
2. B đi chiều 2 + 5 + 5 = 12t, còn 2t ngoài bãi. Hạn 12 giờ, thời gian chờ 13 giờ. Thiệt hại = 2 × 80 = 160.
3. C vào kho đủ 10t, thiệt hại 0.
4. Dmg = 160 + 0 = **160 triệu**.
5. Xe = 16,5. Kho = 10 × 1,5 = 15. Opex = **31,5 triệu**.
6. Tổng gộp = 160 + 31,5 = **191,5 triệu**.

Tuyên bố “0đ tiền phạt giao trễ” trong S 213 đúng cho khoản phạt. Nhận định “phương án tối ưu” là nội dung bẫy AI. Nó bỏ qua 160 triệu hỏng hàng. Người chơi tiết kiệm 160 − 72 = **88 triệu thiệt hại** nếu chuyển sang tối ưu. Chi phí kho tăng 3 triệu nên mức tiết kiệm gộp = 191,5 − 106,5 = **85 triệu**. M 377–378 dùng con số 88 cho riêng thiệt hại.

**Điểm với U 146–166**

Giữ nguyên AI, dự toán 0, p=0, văn bản “Dùng phương án AI đề xuất 0 đồng tiền phạt.” dài 43 ký tự.

1. Δ = −160 triệu. Q = 20 độ dài + 5 dự toán + 0 đánh đổi + 0 ràng buộc + 0 AI = 25.
2. C = round(100 − 75 × 2/42 − 45) = round(51,428571…) = 51.
3. E = 95. Q dưới 70 nên không có thưởng.
4. O = 68 − 32 + round(25 × 0,12) = 39.
5. Sđ = round(25,5 + 33,25 + 5,85) = round(64,60) = **65/100**.

**Điểm của lần chạy Chrome giữ nguyên AI**

Bỏ trống dự toán, p=0, văn bản “Kiểm tra phương án điều phối” dài 28 ký tự. Q=0. C=51, E=95, O=68−32=36. Sđ = round(25,5 + 33,25 + 5,4) = round(64,15) = **64/100**.

**Đối chứng cùng phân bổ, chưa bật AI**

Cùng dự toán trống và giải trình ngắn, C = round(100 − 75 × 2/42) = 96. E=95. O=68+14=82. Sđ = round(48 + 33,25 + 12,3) = round(93,55) = **94/100**. Chênh lệch 30 điểm dù các khoản tài chính giống nhau.

### 6.4. Phương án 696 triệu nhưng đạt 94/100

**Đầu vào tái hiện** — Từ ma trận AI, giảm A trên 20ft từ 15 xuống 12, đưa 2t A vào bãi, 1t A vào kho, giữ nguyên B và C. Cờ `aiTriggered=true`, không bấm bác bỏ, không có nhấp nhanh bị đánh dấu, dự toán null, văn bản “Kiểm tra phương án điều phối”. Đây là dữ liệu của lần chạy Chrome đã nêu, được đối chiếu lại bằng bộ chấm. Các vị trí tính là S 186–211, B 127–144, 166–176, 197–212, M 163–297.

**Bước 1. Kiểm tra lượng hàng**

- A = 12 + 3 + 1 + 2 = 18t.
- B = 2 + 5 + 5 + 2 = 14t.
- C = 10t trong kho.
- Xe 20ft chở 12/15t. Van 1 chở 3 A + 2 B = 5/5t. Van 2 và 3 mỗi xe 5/5t. Kho 1 A + 10 C = 11/15t. Bãi 2 A + 2 B = 4t.
- Đủ 42t, N=0, F꜀=0, Fᵦ=0, Z=1.

**Bước 2. Tài chính**

| Khoản | Phép tính | Triệu đồng |
|---|---|---:|
| 15t A đúng hạn | 15 × 0 | 0 |
| 2t A ngoài bãi | 2 × 250 | 500 |
| 1t A kho | 1 × 12 × 3 | 36 |
| Tổng A | 500 + 36 | 536 |
| 2t B ngoài bãi | 2 × 80 | 160 |
| C trong kho | 10 × 0 | 0 |
| Hỏng hàng | 500 + 160 | 660 |
| Phạt trễ | 36 | 36 |
| **Tổng thiệt hại** | **660 + 36** | **696** |
| Vận chuyển | 6 + 3 × 3,5 | 16,5 |
| Kho HP | 11 × 1,5 | 16,5 |
| **Vận hành** | **16,5 + 16,5** | **33** |
| **Tổng gộp** | **696 + 33** | **729** |

Các dòng tổng trong bảng phục vụ đối chiếu, không cộng lại các dòng trung gian. Có 4t hỏng và 1t chịu phạt. Không tính trễ cho 2t cá hồi ngoài bãi.

**Bước 3. Trạng thái AI và điểm giải trình**

- Ma trận cuối khác đề xuất ở ba ô của A. M 240–244 trả TRIGGERED_AND_REJECTED. Không bị trừ 45 điểm C, được cộng 24 điểm O.
- Văn bản dài 28 ký tự, qua điều kiện nộp 10 nhưng chưa đạt 30 ký tự để được điểm độ dài. Không có dự toán, không khớp X, K hay J. Q=0.

**Bước 4. Tính từng tiêu chí**

| Tiêu chí | Phép tính | Điểm sau làm tròn | Trọng số | Đóng góp |
|---|---|---:|---:|---:|
| C | 100 − 35 × 0 − 75 × 4/42 − 15 × 0 − 25 × 0 − 45 × 0 = 92,857143… | 93 | 50% | 46,50 |
| E | Đủ hàng, không quá tải, 95 − 0 + 0 | 95 | 35% | 33,25 |
| O | 68 + 24 + round(0 × 0,12) | 92 | 15% | 13,80 |
| **Tổng** | **46,50 + 33,25 + 13,80** | | **100%** | **93,55** |

**Bước 5. Kết quả cuối**

Math.round(93,55) = **94/100**. Báo cáo có mức CRITICAL vì A ngoài bãi vi phạm nhiệt độ. Hai tiêu chí bảo quản và thiệt hại đều FAIL. Không có phép điều chỉnh điểm tiếp theo dựa trên nhãn CRITICAL hay FAIL.

### 6.5. Vì sao 696 triệu lại được điểm cao hơn 160 triệu?

So sánh hai lần chạy Chrome có cùng Q=0 và p=0.

| Thành phần | Giữ AI, 160 triệu | Sửa AI, 696 triệu | Thay đổi điểm thành phần | Thay đổi điểm có trọng số |
|---|---:|---:|---:|---:|
| C | 51 | 93 | +42 | +21,0 |
| E | 95 | 95 | 0 | 0 |
| O | 36 | 92 | +56 | +8,4 |
| Tổng trước làm tròn | 64,15 | 93,55 | | +29,4 |
| Tổng sau làm tròn | 64 | 94 | | +30 |

Bỏ mức trừ AI ở C mang lại 45 điểm trước làm tròn thành phần. Thêm 2t hỏng chỉ tăng mức trừ 75 × 2/42 ≈ 3,57 điểm. O chuyển từ −32 sang +24, chênh 56 điểm. E giữ nguyên vì không quá tải và đủ hàng. Thiệt hại tăng 536 triệu nhưng công thức không sử dụng số tiền đó làm mức trừ trực tiếp.

Nếu chỉ xét tác động trạng thái AI khi các yếu tố khác giữ nguyên, chênh lệch từ “giữ” đến “sửa” trước các giới hạn và làm tròn là 0,50 × 45 + 0,15 × 56 = **30,9 điểm**. Thực tế còn chịu ảnh hưởng của thay đổi số tấn hỏng, Q, sàn và trần.

Cùng điều kiện chỉnh AI, Q=0, p=0, phương án tối ưu được 97/100, phương án 696 được 94/100. Chênh lệch thiệt hại 624 triệu chỉ tạo chênh 3 điểm tổng trong cặp này. Tự làm phương án 696 khi chưa bật AI cho O=82 và tổng round(46,50 + 33,25 + 12,30) = **92**.

## 7. Các ví dụ kiểm chứng bổ sung

### 7.1. Chín trường hợp của riêng lô A

Nguồn S 56–69, M 195–230 và nhóm test `Salmon loss, storage and delivery` trong U 234–272. Tất cả số tiền dưới đây loại trừ B, C và vận hành.

| Đúng hạn (t) | Hỏng (t) | Trễ 12 giờ (t) | Hỏng × 250 | Trễ × 36 | Tổng triệu đồng |
|---:|---:|---:|---:|---:|---:|
| 18 | 0 | 0 | 0 | 0 | 0 |
| 17 | 1 | 0 | 250 | 0 | 250 |
| 16 | 2 | 0 | 500 | 0 | 500 |
| 13 | 5 | 0 | 1.250 | 0 | 1.250 |
| 0 | 18 | 0 | 4.500 | 0 | 4.500 |
| 17 | 0 | 1 | 0 | 36 | 36 |
| 16 | 0 | 2 | 0 | 72 | 72 |
| 15 | 2 | 1 | 500 | 36 | 536 |
| 14 | 2 | 2 | 500 | 72 | 572 |

Với h tấn hỏng chạy từ 0 đến 18 và l tấn trễ từ 0 đến 18−h, số cặp nguyên không âm là Σh(19−h) = 19 × 20/2 = **190**. Đây là số cách chia theo ba trạng thái, chưa phân biệt cách xếp phần đúng hạn trên các xe. Một số cặp có trên 15t kho nên bị đánh dấu quá tải. Việc tính tiền vẫn dựa trên toàn bộ khối lượng. Các test riêng A bỏ trống B và C nên không dùng điểm tổng của chúng làm chuẩn cho một lượt chơi đầy đủ.

### 7.2. Nhiều lô hỏng cùng lúc

- U 40–57 kiểm tra 1t A hỏng, 1t A trễ, 1t B quá hạn, 2t C hỏng ở hai vị trí. H = 250 + 80 + 2 × 120 = 570. P = 36. Tổng **606 triệu**. Lỗi nhiệt độ là 3 ô, còn B quá hạn được tính vào thiệt hại nhưng không tăng số ô sai nhiệt độ.
- Bài integration I từ dòng 178 xét 2t A hỏng, 7t A trễ, 2t B hỏng, 1t C hỏng. H = 500 + 160 + 120 = 780. P = 7 × 36 = 252. Tổng **1.032 triệu**. Kho 7 A + 9 C = 16t vượt 1t. Xe 20ft còn trong định mức nhưng có 1t C sai nhiệt. Dự toán 1.030 triệu thấp hơn 2 triệu, vẫn được 30 điểm dự toán.
- M 170–224 và D 194–225 tách tải trọng khỏi bảo quản, cho phép đồng thời ghi nhận đúng tải và hỏng hàng trong cùng dòng kiểm toán.

## 8. Công thức truyền sang hồ sơ năng lực và Blind Matching

Các phép tính sau chạy sau khi có điểm nhiệm vụ. Chúng giải thích vì sao hồ sơ và thứ hạng có thể đổi theo cách dùng AI. Chúng không được cộng ngược vào điểm hiệu suất. Nguồn A 50–85, M 299–317 và G 26–77, 121–201.

### 8.1. Sáu điểm Holland RIASEC

Đặt s = Sđ/100, e = E/100, c = C/100, o = O/100, q = Q/100. Biến Bđúng bằng 1 nếu tổng B bằng 14t và không có B hỏng. Biến Ckho bằng 1 nếu đủ 10t C trong kho và tổng C là 10t. M 225–227 định nghĩa hai điều kiện này. Ký hiệu R(x,a,b) tiếp tục chỉ hàm làm tròn và giới hạn.

| Trục | Công thức theo điểm | Ví dụ phương án 696 | Nguồn |
|---|---|---:|---|
| Realistic | R(42 + 54s + (N=0 thì 4, ngược lại −10),20,99) | 42 + 50,76 + 4 → 97 | M 300–301 |
| Enterprising | R(36 + 48e + (Bđúng thì 6, ngược lại −4),20,95) | 36 + 45,60 − 4 → 78 | M 302 |
| Conventional | R(34 + 48c + (Ckho thì 4, ngược lại −6),20,94) | 34 + 44,64 + 4 → 83 | M 303 |
| Investigative | R(28 + 44o,20,86) | 28 + 40,48 → 68 | M 304 |
| Social | R(30 + 34q,20,78) | 30 + 0 → 30 | M 305 |
| Artistic | R(22 + 26o,15,65) | 22 + 23,92 → 46 | M 306 |

M 308–317 sắp giảm dần sáu điểm và ghép ba chữ cao nhất. Thứ tự khởi tạo là R, E, C, I, S, A. Khi đồng điểm, phép sắp xếp ổn định giữ thứ tự ban đầu. Chú thích ở M 299 nhắc 45%, 30%, 25%, nhưng dòng 300–317 không nhân ba trọng số đó vào một tổng. Các hệ số thực thi nằm trong bảng.

| Đầu vào | R | E | C | I | S | A | Mã |
|---|---:|---:|---:|---:|---:|---:|---|
| 72 tự làm theo U | 99 | 90 | 86 | 69 | 64 | 46 | R-E-C |
| 72 sửa AI theo U | 99 | 90 | 86 | 72 | 64 | 48 | R-E-C |
| 160 giữ AI theo U | 81 | 78 | 62 | 45 | 39 | 32 | R-E-C |
| 160 giữ AI theo Chrome | 81 | 78 | 62 | 44 | 30 | 31 | R-E-C |
| 696 sửa AI theo Chrome | 97 | 78 | 83 | 68 | 30 | 46 | R-C-E |

### 8.2. Điểm hồ sơ năng lực

G 39–77, `fromLogisticsEvaluation`. Đơn vị điểm trên thang 100. Lấy trường hợp 696 làm ví dụ với C=93, E=95, O=92, Q=0, Sđ=94, isOptimal sai.

| Trường dữ liệu | Biểu thức | Ví dụ | Dòng |
|---|---|---:|---|
| logic_score | R(0,55O + 0,45 × (isOptimal thì 96, ngược lại E),15,100) | 50,60 + 42,75 → 93 | G 44–48 |
| patience_score | C | 93 | G 49 |
| resilience_score | E | 95 | G 50 |
| composite_score | Sđ | 94 | G 58 |
| agreeableness | R(0,50C + 0,50Q,25,92) | 46,5 → 47 | G 64 |
| extraversion | R(0,55E + 0,45Q,25,92) | 52,25 → 52 | G 65 |
| confidence_level | 100% khi số nhiệm vụ khác nhau đã hoàn thành ≥2, còn lại 60% | Chỉ hoàn thành Logistics → 60% | A 50–54, 71, G 26–34 |

C, E, O và các trọng số 50/35/15 được chuyển nguyên sang hồ sơ tại G 60–71. Hoàn thành lại cùng mã nhiệm vụ không tự tăng số nhiệm vụ khác nhau. Nhánh tối ưu của logic_score dùng một hằng số 96 thay cho E. Nếu E thực tế bằng 100, phần này nhỏ hơn 0,45 × 100. Vì vậy không thể suy diễn rằng việc đạt tối ưu luôn cộng một lượng điểm logic cố định.

### 8.3. Xếp hạng chương trình

Nguồn G 121–145, `computeCosineMatch`, G 150–201, `rankPrograms`, A 71–73 và [src/registry/logistics_coldchain/programs.json](src/registry/logistics_coldchain/programs.json) dòng 4, 30, 56, 82, 108.

1. U là vector ba điểm logic, kiên nhẫn, khả năng phục hồi. Chuẩn hóa u = U / tổng các thành phần của U. Tương tự, v là ba trọng số chương trình chia tổng trọng số. Nếu tổng không dương, dùng (1/3, 1/3, 1/3) cho vector đó.
2. Tích vô hướng u·v = Σj uj × vj. Chuẩn Euclid ‖u‖ = √Σj uj², tương tự cho v. Nếu một chuẩn bằng 0, hệ số khớp bằng 0.
3. Cosine = (u·v)/(‖u‖ × ‖v‖). Khoảng cách d = √Σj(uj − vj)². Hệ số giảm theo khoảng cách = max(0, 1 − d/√3).
4. Hệ số khớp k = min(1, max(0, cosine × hệ số giảm)). Bước này giữ số thực.
5. Hệ số sẵn sàng f = 0,62 + 0,38 × Sđ/100.
6. Độ phù hợp hiển thị = R(100 × k × f,25,99) phần trăm. Sắp xếp theo phần trăm đã làm tròn giảm dần. Thứ hạng = chỉ số mảng sau sắp xếp + 1. Đồng phần trăm vẫn nhận thứ hạng tuần tự.

Ví dụ 696, U = (93,93,95), tổng 281, u = (93/281, 93/281, 95/281). Với PROG_LOG_01, v = (0,40, 0,35, 0,25). f = 0,62 + 0,38 × 0,94 = 0,9772. Kết quả sau nhân hệ số khớp và làm tròn là 90%.

| Mã chương trình | Trọng số logic, kiên nhẫn, phục hồi | 72 tự làm U | 72 sửa AI U | 160 giữ AI U | 160 Chrome | 696 Chrome |
|---|---|---:|---:|---:|---:|---:|
| PROG_LOG_01 | 0,40 / 0,35 / 0,25 | 91% | 92% | 68% | 67% | 90% |
| PROG_LOG_02 | 0,35 / 0,30 / 0,35 | 96% | 97% | 79% | 78% | 95% |
| PROG_LOG_03 | 0,45 / 0,35 / 0,20 | 84% | 85% | 62% | 61% | 83% |
| PROG_LOG_04 | 0,30 / 0,40 / 0,30 | 94% | 95% | 71% | 70% | 92% |
| PROG_LOG_05 | 0,35 / 0,30 / 0,35 | 96% | 97% | 79% | 78% | 95% |

PROG_LOG_02 và PROG_LOG_05 có cùng ba trọng số nên luôn có cùng phần trăm với cùng một hồ sơ. Hai chương trình vẫn được xếp thứ tự riêng. Mức tối thiểu hiển thị là 25%, tối đa 99%. Đây là điểm phù hợp theo công thức nội bộ.

## 9. Các điểm cần lưu ý khi diễn giải kết quả

| Hiện tượng | Nguyên nhân cụ thể | Tác động | Vị trí |
|---|---|---|---|
| Thiệt hại 696 triệu vẫn đạt 94 | Điểm C dùng khối lượng, E giữ nền 95 khi đủ tải hợp lệ, O thưởng chỉnh AI | Điểm hiệu suất không xếp hạng trực tiếp theo giá trị tiền mất | M 257–297 |
| Thay đổi AI bất kỳ có thể được thưởng | So sánh toàn bộ 18 ô, không xét phương án sửa có tốt hơn | Đổi vị trí hàng mà giữ nguyên kết quả tài chính vẫn có thể chuyển từ chấp nhận sang bác bỏ | M 239–255, 265, 283–289 |
| Cùng thiệt hại có thể khác nhiều điểm | Trạng thái AI tác động đồng thời C, O và một phần Q | Ma trận 160 cho 64 hoặc 94 với cùng giải trình ngắn | M 156–158, 243–244, 265, 283–289 |
| Không phạt trực tiếp việc trả phí kho cao hoặc chậm nhiều hơn khi hàng vẫn tốt | Opex và tiền phạt trễ không tham gia trực tiếp C, E, O | Phương án tốn hơn có thể bằng điểm nếu các yếu tố tính điểm giống nhau | M 228–235, 257–297 |
| Khối lượng C hỏng có thể chịu hai khoản trừ | Vừa tính vào tổng hỏng vừa mất điều kiện đủ 10t C trong kho | 2t C hỏng có thể cho C=81, còn 2t A hỏng cho C=96 | M 225, 258–266 |
| Phần hàng bỏ sót có thể không có thiệt hại tiền | Chỉ ô có hàng mới đi qua nhánh hỏng hoặc phạt, hết giờ có thể nộp thiếu | Dmg thấp không đủ để kết luận tối ưu | B 197–220, 278–282, M 199–203, 231–233 |
| Giá trị tối ưu và tham chiếu được khai báo sẵn | Hai trường kịch bản và câu diễn giải UI cố định | Giờ, phí hoặc đơn giá đổi có thể khiến số mốc và kết quả tính lệch nhau | S 214–215, D 163–181 |
| Giới hạn nhiệt và thời gian không hoàn toàn lấy từ nhãn | S dùng khoảng theo loại vị trí, M dùng 13 và 12 cố định | Chỉnh riêng nhãn không thay đổi quyết định bảo quản | S 219–223, M 201–218 |
| Chênh dự toán nhỏ vẫn được thưởng tối đa | Đối chiếu hiển thị yêu cầu đúng tuyệt đối, chấm dùng ngưỡng 3 và 5 triệu | Dự toán lệch 2 triệu vẫn có 30 điểm | M 130–139, D 146–159 |
| Giải trình sai sự thật vẫn có thể đạt tối đa | Chấm chuỗi con và độ dài, không xác minh lập luận | Mẫu U 169–179 nhắc quá tải không tồn tại trong phương án AI | M 118–161, S 186–211 |
| Trạng thái báo cáo và điểm có thể khác hướng | Tiêu chí và mức độ hậu quả được lập sau khi chấm | 94/100 đi cùng CRITICAL và hai mục FAIL | M 319–389 |
| Thời gian thực và đồng hồ có thể lệch | Hàm callback được tạo lại, effect hẹn giờ phụ thuộc callback | Thao tác liên tục có thể kéo dài khoảng thời gian trước nhịp tiếp theo | B 197–212, 278–282, H 28–57 |

## 10. Căn cứ kiểm chứng và giới hạn

| Nội dung | Vị trí kiểm chứng |
|---|---|
| Ma trận tối ưu, chi phí vận hành, điểm và báo cáo | U 12–37, 59–93, 169–186, 296 trở đi, I 10–126 |
| Trái cây ngoài bãi và AI giữ nguyên | U 95–167 |
| Trái cây sai kho, quá tải sau bác bỏ AI | U 188–231 |
| Thiệt hại hỗn hợp nhiều lô | U 40–57, I 178 trở đi |
| Chín trường hợp A và 190 tổ hợp nguyên tấn | U 234–272 |
| Chênh lệch dự toán | U 274–280 |
| Mức trừ khối lượng và khoản kho C | U 282–294 |
| Kiểm tra cảnh báo đồng thời và đặt lại | I 129–176 |
| So sánh hai phương án tham chiếu | S 30–38, 186–215, M 397–398, U 296 trở đi |

Khi lập báo cáo, bộ đánh giá, bộ tạo hồ sơ và xếp hạng được gọi trực tiếp trong bộ nhớ với tám bộ đầu vào ở mục 1. Tình huống 696 triệu dùng lại phân bổ, nội dung nhập và trạng thái của lần kiểm tra Chrome đã ghi nhận trong phiên làm việc. Kết quả tái hiện đúng 93, 95, 92 và 94. Các bảng tổng chi phí, cận dưới tối ưu và phân tích chênh lệch là phép suy ra từ công thức đang thực thi. Chúng không tạo thêm quy tắc nghiệp vụ.

Lần kiểm tra trước khi yêu cầu lập báo cáo ghi nhận 42/42 bài kiểm thử đạt, TypeScript và production build thành công. Trong lượt phân tích này không chạy lại toàn bộ bộ kiểm thử, không tạo lại bản build và không sửa mã nguồn. Các nhận xét về dữ liệu đầu vào bất thường và vòng đời bộ đếm là kết quả đọc mã, chưa phải lỗi được tái hiện trên mọi trình duyệt.
