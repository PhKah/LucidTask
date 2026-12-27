# LucidTask — Cập nhật công thức Logistics Cold Chain

Nhánh `fix/duc-ui-ux` · HEAD `0b00973` · nhiệm vụ `IND_LOG_COLDCHAIN`.

## 1. Kết quả để trưởng nhóm đối chiếu

Màn hình kết quả Logistics đọc điểm mới từ `evaluation.performance.score`. Hồ sơ hướng nghiệp tiếp tục lấy `evaluation.scores.composite`. Với phương án mất 696 triệu, học sinh thấy **53/100 điểm điều phối**. Điểm 94 vẫn tồn tại ở hồ sơ hướng nghiệp cho đầu vào thử nghiệm cũ. Phương án vi phạm tải trọng, thiếu, thừa hoặc sai dữ liệu nhận `null` ở điểm nghiệp vụ và có giải thích lỗi.

| Phương án | Hỏng (t) | Đúng hạn (t) | Thiệt hại | Vận hành | Tổng chi phí | Điểm |
|---|---:|---:|---:|---:|---:|---:|
| Tối ưu | 0 | 40 | 72 | 34,5 | 106,5 | 100 |
| Đề xuất AI | 2 | 40 | 160 | 31,5 | 191,5 | 76 |
| Sửa AI, để cá hồi ngoài bãi | 4 | 37 | 696 | 33 | 729 | 53 |

Đơn vị tiền trong báo cáo là triệu đồng trừ khi ghi rõ VND. Khối lượng tính bằng tấn. Cả ba mốc khớp khi chạy bộ tính và trên Chrome. Không thay đổi kỳ vọng 100, 76, 53.

## 2. Đối chiếu ba phiên bản

Bản đầu dùng để so sánh là mã tại HEAD. Bản kế tiếp là cây làm việc trước lượt này, đã được ghi trong [LOGISTICS_FORMULA_REVIEW.md](LOGISTICS_FORMULA_REVIEW.md). Khi bắt đầu có 12 tệp đã sửa và báo cáo cũ chưa được Git theo dõi. Các thay đổi đó được giữ lại.

| Nội dung | Bản tại 0b00973 | Bản trước lượt này | Điểm nghiệp vụ mới |
|---|---|---|---|
| 50% | Conscientiousness trừ 25 điểm mỗi lỗi nhiệt độ, 35 mỗi vị trí quá tải, thêm các khoản kho C, thiếu hàng và AI | Đổi khoản nhiệt độ thành 75 × số tấn hỏng / 42, bao gồm trái cây quá hạn | F đo tổng chi phí so với mức thấp nhất khả thi |
| 35% | Emotional Stability dùng các ngưỡng thiệt hại 72, 110, 160 khi đủ hàng, không quá tải và không lỗi nhiệt độ. Điểm nền lần lượt 95, 80, 64, 48. Quá tải 38, trường hợp khác 46 | Nền 95 nếu đủ hàng, 38 nếu quá tải, còn lại 46. Giữ nhấp nhanh và thưởng giải trình | B đo tỷ lệ khối lượng nguyên vẹn |
| 15% | Openness xét cách dùng loại phương tiện, AI, giải trình | Vẫn thưởng thay đổi ma trận AI dù phương án tệ hơn | G đo lượng còn tốt giao đúng hạn so với mức khả thi |
| Điều kiện | Có thể có điểm khi thiếu hoặc quá tải | Vẫn có điểm số sau khi trừ | Kiểm toán và từ chối điểm chính thức nếu không hợp lệ |
| Làm tròn | Từng thành phần rồi tổng | Từng thành phần rồi tổng | Chặn mỗi tỷ lệ trong 0–100, giữ số thực, chỉ làm tròn S |
| Phạm vi | Một điểm phục vụ nhiều mục đích | Một điểm cho cả hồ sơ và nhiệm vụ | Hai trường riêng, giữ mô hình hướng nghiệp của cây làm việc |

Bản đầu nhận biết các mức thiệt hại nhưng gắn kết quả tài chính với ổn định cảm xúc. Các ngưỡng tạo bước nhảy, số lỗi không phản ánh tấn hỏng, và trái cây quá hạn không phải lỗi nhiệt độ. Bản kế tiếp đo đúng khối lượng hỏng, nhưng 1t cá hồi và 1t trái cây cùng bị trừ khoảng 1,79 điểm thành phần dù thiệt hại chênh 170 triệu. Chuyển từ giữ nguyên sang sửa AI bỏ mức trừ 45 và đổi thưởng Openness từ −32 thành +24. Tác động riêng trước chặn và làm tròn có thể đạt 0,50 × 45 + 0,15 × 56 = 30,9 điểm. Trong lần chạy trước, phương án 160 triệu đạt 64 trong khi phương án 696 triệu đạt 94.

Cách mới giữ việc xét tiền thực tế của bản đầu và khối lượng hỏng của bản sau, bổ sung giao đúng hạn. Các thao tác, AI và văn bản không tham gia ba tỷ lệ nghiệp vụ.

## 3. Căn cứ nghiệp vụ và tài chính

[ASCM SCOR Performance](https://scor.ascm.org/performance) mô tả các thuộc tính chi phí và độ tin cậy, bao gồm giao đúng hạn, đúng số lượng. LucidTask dùng các khía cạnh đó làm căn cứ tham khảo để xét chi phí, tính nguyên vẹn và tiến độ. **Trọng số 50/35/15, tỷ lệ F/B/G, đơn giá, ngưỡng nhiệt độ và quy tắc hỏng là quy ước mô phỏng của dự án. SCOR không quy định bộ trọng số này. Chưa có xác thực của doanh nghiệp cho dữ kiện mô phỏng.**

Gọi x(i,r) là lượng lô i ở vị trí r. W(r) = tổng x(i,r) trên ba lô. Fxe gồm xe 20ft và ba Van. K là kho HP, Y là bãi. I bằng 1 khi điều kiện đúng và 0 khi sai.

| Khoản | Công thức | Điều kiện áp dụng |
|---|---|---|
| Vận chuyển V | 6 × I(W(20ft)>0) + 3,5 × số Van có hàng | Tính phí cố định một lần mỗi xe được dùng |
| Lưu kho Kphí | 1,5 × W(K) | Tính trên toàn bộ khối lượng đưa vào kho |
| Vận hành O | V + Kphí | Không có phí riêng cho bãi hoặc chuyến sáng trong dữ liệu |
| Hỏng H | Σ h(i) × v(i) | h là tấn hỏng, v là triệu đồng/tấn |
| Phạt P | Σ l(i) × d(i) × p(i) | l là tấn còn tốt giao trễ, d là giờ trễ, p là triệu đồng/tấn/giờ |
| Thiệt hại D | H + P | Giá trị đối chiếu dự toán |
| Tổng chi phí T | O + D | Mẫu số của hiệu quả tài chính |

Mã lưu tiền bằng VND, lấy phí xe, phí kho, giá trị hàng và phạt từ scenario. Hàng tại mỗi ô được xét theo thứ tự hỏng, còn tốt giao trễ, còn tốt đúng hạn. Nếu hỏng thì không tính phạt giao trễ. Điều kiện nhiệt độ giữ nguyên kiểm tra giao nhau của hai dải nhiệt. Lưu bãi 13 giờ và trễ 12 giờ là hai đại lượng riêng. Giờ lưu bãi và trễ theo lô được khai báo trong scenario.

| Lô | Xe chiều | Kho HP | Bãi chờ | Công thức thiệt hại (triệu đồng) |
|---|---|---|---|---|
| A, 18t, 0 đến +4°C | Xe 20ft đến 17h30, Van đến đúng 18h, đều đúng hạn | 0°C, còn tốt, trễ 12 giờ | Hỏng | 250 × x(A,Y) + 12 × 3 × x(A,K) |
| B, 14t, +2 đến +8°C | Đạt trong phần giao +2 đến +4°C | Hỏng do quá lạnh | Hỏng vì 13 giờ vượt 12 giờ | 80 × (x(B,K) + x(B,Y)) |
| C, 10t, −18°C trở xuống | Hỏng | −18°C, giao lúc 06h sáng hôm sau trong hạn 72 giờ | Hỏng | 120 × (Σ trên Fxe x(C,r) + x(C,Y)) |

Ví dụ A ngoài bãi 2t và trong kho 1t mất 500 + 36 = 536 triệu. Hàng B trong kho vừa chịu phí kho vừa gây thiệt hại hỏng, không có phạt trễ. Chi phí xe không chia theo từng lô vì một xe có thể chở nhiều lô và chỉ trả một lần.

## 4. Kiểm chứng các mốc tối ưu

1. Tổng khối lượng 18 + 14 + 10 = 42t. Bốn xe chở 15 + 3 × 5 = 30t. Cả 32t A và B cần xe chiều để còn tốt và đúng hạn. Tối đa 10t C còn tốt có thể giao sáng hôm sau. Do đó giới hạn là 30 + 10 = 40t.
2. Tối thiểu 2t A hoặc B không được đi chiều. Mỗi tấn như vậy mất ít nhất min(36 phạt A trong kho, 250 hỏng A ngoài bãi, 80 hỏng B) = 36 triệu. Hỏng C chỉ tăng thiệt hại. Cận dưới của D là 72 triệu.
3. Gửi 16t A, 14t B đi chiều, giữ 2t A và 10t C trong kho dùng 12/15t. Không có hàng hỏng. Phương án đạt đồng thời 40t đúng hạn và 72 triệu thiệt hại.
4. Phí xe 6 + 3 × 3,5 = 16,5. Kho 12 × 1,5 = 18. Vận hành 34,5. Tổng 106,5.
5. Kiểm tra tối ưu **tổng chi phí** độc lập với tối ưu thiệt hại. Nếu ít nhất 3t A và B không đi chiều thì riêng D ≥ 108 triệu. Nếu đúng 2t thì phải dùng đủ bốn xe cho A và B. Đổi 1t A lưu kho sang B hỏng tăng thiệt hại ít nhất 44 triệu và chỉ có thể tiết kiệm tối đa 1,5 triệu phí kho trên tấn đó. Đổi A lưu kho sang A hỏng hoặc C lưu kho sang C hỏng cũng tăng nhiều hơn phần phí tiết kiệm. Nếu không chạy một trong bốn xe thì sức chở chiều tối đa còn 25t, ít nhất 7t A và B ở lại. Không phương án nào trong các trường hợp này có tổng dưới 106,5 triệu. Lập luận áp dụng cho bước nguyên tấn của giao diện hiện tại.

Hai ma trận tham chiếu được kiểm toán một lần khi nạp module bằng cùng hàm với người chơi. Mẫu số G lấy từ lượng đúng hạn của phương án tham chiếu đã kiểm chứng. Không tìm kiếm tổ hợp trong từng lượt chơi.

## 5. Hợp lệ, tính điểm và diễn giải

Với số đã phân bổ đủ từng lô, mọi ô là số hữu hạn không âm và trong phạm vi tính tiền, mọi vị trí và lô hợp lệ, tải không vượt 15t xe 20ft, 5t mỗi Van, 15t kho, hệ thống mới trả điểm. Bãi không giới hạn tải. Khi thiếu, thừa, sai dữ liệu hoặc quá tải, hệ thống ghi lỗi và hiển thị kiểm toán tạm tính. Ô dữ liệu không hợp lệ không được dùng để tính tiền. Các ô hợp lệ vẫn được kiểm toán. Điểm null khác với 0 điểm.

Đặt N = 42, h = tổng tấn hỏng, g = tổng tấn còn tốt đúng hạn, gmax = 40, Tmin = 106,5 triệu. Mỗi thành phần chặn từ 0 đến 100. Tỷ lệ có mẫu không dương hoặc dữ liệu không hữu hạn được bảo vệ để tránh NaN và Infinity.

| Thành phần | Công thức | Ý nghĩa |
|---|---|---|
| F | 100 × Tmin / T | Chi phí thực tế tăng trong khi các yếu tố khác giữ nguyên thì F giảm |
| B | 100 × (N − h) / N | Mỗi tấn hỏng làm giảm tỷ lệ bảo toàn, không phụ thuộc đơn giá |
| G | 100 × g / gmax | Mức đạt so với trần giao đúng hạn khả thi |
| Tỷ lệ giao đúng hạn thực tế | 100 × g / N | Hiển thị riêng, không cộng lần nữa |
| S | Math.round(0,50 × F + 0,35 × B + 0,15 × G) | Chỉ làm tròn điểm cuối. Giao diện định dạng số lẻ để dễ đọc |

Khi có bất kỳ hàng hỏng, bảo quản luôn không đạt. Phương án có thể đúng tải nhưng sai nhiệt độ. Hỏng hàng được phản ánh trong cả chi phí, bảo quản và lượng giao đúng hạn theo ba mục tiêu đã chọn. Đây không phải tính tiền hỏng hai lần.

## 6. Ba phép tính cụ thể

| Phương án và lô | 20ft | Van 1 | Van 2 | Van 3 | Kho | Bãi |
|---|---:|---:|---:|---:|---:|---:|
| Tối ưu A | 15 | 1 | 0 | 0 | 2 | 0 |
| Tối ưu B | 0 | 4 | 5 | 5 | 0 | 0 |
| AI A | 15 | 3 | 0 | 0 | 0 | 0 |
| AI B | 0 | 2 | 5 | 5 | 0 | 2 |
| 696 A | 12 | 3 | 0 | 0 | 1 | 2 |
| 696 B | 0 | 2 | 5 | 5 | 0 | 2 |
| C trong cả ba trường hợp | 0 | 0 | 0 | 0 | 10 | 0 |

**Tối ưu.** H = 0. P = 2 × 12 × 3 = 72. O = 16,5 + 18 = 34,5. T = 106,5. Hàng tốt 42t, giao đúng hạn 16 + 14 + 10 = 40t. F = B = G = 100. S = 100. Tỷ lệ thực tế 40/42 = 95,24%.

**Giữ AI.** 2t trái cây chờ quá hạn làm H = 160. P = 0. O = 16,5 + 15 = 31,5. T = 191,5. Hàng tốt 40t, đúng hạn 18 + 12 + 10 = 40t. F ≈ 55,613577, B ≈ 95,238095, G = 100. Điểm trước làm tròn ≈ 76,140122 nên S = 76. G đạt 100 dù hỏng 2t và bảo quản không đạt. Mức tiết kiệm khi chuyển sang phương án tối ưu là 88 triệu thiệt hại và 85 triệu tổng chi phí.

**Phương án 696.** H = 2 × 250 + 2 × 80 = 660. P = 1 × 12 × 3 = 36. D = 696. O = 16,5 + 11 × 1,5 = 33. T = 729. Còn tốt 38t, đúng hạn 15 + 12 + 10 = 37t. F ≈ 14,609053, B ≈ 90,476190, G = 92,5. Tỷ lệ đúng hạn thực tế 37/42 ≈ 88,10%. Điểm trước làm tròn ≈ 52,846193 nên S = 53. Chỉnh AI không còn tạo khoản thưởng cho điểm điều phối.

## 7. Đánh giá AI, dự toán và giải trình

Đánh giá nghiệp vụ nằm trong `performance.aiOutcome`, `aiSummary`, `aiComparison` và `performance.criteria`. Ưu tiên phương án hợp lệ, tiếp theo ít tấn hỏng hơn, cuối cùng so điểm chưa làm tròn. Cách dùng AI không nằm trong F, B, G.

| Trường hợp | Kết luận |
|---|---|
| Không bật AI | SELF, tự thực hiện |
| Giữ nguyên ma trận AI | ACCEPTED, nêu lỗi 2t trái cây chờ quá hạn |
| Chỉnh tốt hơn | IMPROVED, ghi nhận phản biện hiệu quả |
| Đổi vị trí, kết quả ngang nhau | UNCHANGED, không khen cải thiện |
| Sửa tệ hơn hoặc tạo phân bổ không hợp lệ so với AI hợp lệ | WORSE, nêu chênh lệch và lỗi |

Ví dụ 5t A lưu kho cùng 10t C làm kho đầy, D = 180, O = 39, T = 219. Dù chi phí cao hơn AI, phương án bảo toàn cả 42t nên được ưu tiên ở bước so sánh hàng hóa. Điểm S vẫn được tính bằng công thức tài chính và chất lượng chung.

Dự toán là tiền thiệt hại D. Sai lệch có dấu bằng round(dự toán triệu × 1.000.000) − D theo VND. Bỏ trống cho null, nhập 0 khi D = 160 triệu cho −160 triệu. Nhập 191,5 triệu cho phương án AI là cao hơn 31,5 triệu vì cộng cả vận hành. Không thêm ô dự toán tổng chi phí. Trang kết quả hiển thị tổng chi phí riêng.

Giải trình giữ dạng tự do. Phần nghiệp vụ không phân loại lập luận bằng số ký tự hay từ khóa, không dùng mô hình chấm văn bản. Nút nộp thủ công giữ yêu cầu tối thiểu 10 ký tự của giao diện. Hết giờ gửi phân bổ mới nhất, kể cả khi thiếu hàng. Bộ chấm giải trình cũ chỉ còn tác động đến dữ liệu hướng nghiệp theo yêu cầu giữ nguyên công thức.

## 8. Phạm vi giữ nguyên và đối chiếu hồi quy

Không thay công thức Big Five, RIASEC, trọng số hồ sơ, thuật toán Blind Matching hoặc nhiệm vụ QA. `scores.composite`, `aiTrapVerdict`, `planReasoningScore`, `criteria` và `qualitativeInsights` tiếp tục phục vụ luồng cũ. Màn hình Logistics dùng `performance` cho điểm và tiêu chí nghiệp vụ. `ScoringEngine.ts` có thay đổi từ lượt trước so với HEAD và không được chỉnh trong lượt này. `App.tsx` tiếp tục truyền điểm hồ sơ cho trường telemetry `composite_score`.

Đã chạy cùng trình đối chiếu trong bộ nhớ trước và sau thay đổi. Bộ dữ liệu gồm 190 cách chia cá hồi cùng 4 ma trận tối ưu, AI, 696 và rỗng. Mỗi ma trận chạy với hai trạng thái bật AI và hai cấu hình dự toán, giải trình, nhấp nhanh. Tổng cộng (190 + 4) × 2 × 2 = **776 lượt**. Các tổ hợp có thể trùng ma trận và có cả phương án không hợp lệ.

So sánh tuần tự Big Five, sáu trục RIASEC và mã Holland, logic_score, composite_score, mã chương trình theo thứ hạng và phần trăm phù hợp. SHA-256 của chuỗi JSON kết quả trước và sau giống nhau:

`f0095e3df5a5050f5a706209e84c6725dfd137420165dff6c58ac7cc0a0249b4`

Kiểm thử cố định trường hợp 696, giải trình “Kiểm tra phương án điều phối”, dự toán trống, đã bật AI, không nhấp nhanh. Big Five lần lượt C=93, E ổn định cảm xúc=95, O=92, Agreeableness=47, Extraversion=52. Điểm hồ sơ 94. RIASEC R=97, E=78, C=83, I=68, S=30, A=46. Mã R-C-E. Thứ hạng PROG_LOG_02, 05, 04, 01, 03 tương ứng 95%, 95%, 92%, 90%, 83%.

## 9. Kiểm thử thực tế

| Hạng mục | Kết quả |
|---|---|
| npm run type-check | Đạt |
| npm test | 59/59 bài, 10/10 tệp |
| npm run build | TypeScript và Vite production build thành công |
| git diff --check | Không phát hiện lỗi khoảng trắng |
| Chrome headless, bản build cục bộ | Chạy đủ 3 phương án, kiểm tra điểm, tổng chi phí và chiều rộng trang ở 1440 và 390 px. Xem ảnh chụp phương án 696 ở cả hai kích thước, không thấy tràn ngang toàn trang |

Phân bổ bài kiểm thử gồm Logistics evaluator 20, hiệu suất Logistics 16, tích hợp Logistics 4, QA evaluator 4, tích hợp QA 2, scoring 2, matching 3, tích hợp Blind Matching 2, sanity 3 và telemetry 3.

- Cá hồi được kiểm tra toàn bộ 190 tổ hợp nguyên tấn trong hai ngữ cảnh. Một bộ tách riêng tiền lô A, bộ còn lại xếp cả B và C để kiểm tra điều kiện cấp điểm. Giao trễ cả 18t trong kho cho 648 triệu phạt tạm tính và vượt kho nên không nhận điểm.
- B và C được thử ở cả sáu vị trí với 1t và toàn bộ lô. Các ca nhiều lô cùng hỏng kiểm tra tổng 606 triệu và 1.032 triệu, gồm cả trường hợp sai nhiệt lẫn vượt tải.
- Kiểm tra ô âm, NaN, vô cực, chuỗi, null, thiếu trường, số cực lớn, phân bổ thiếu và thừa. Kiểm tra kho 15t và 16t, dùng một hoặc nhiều xe, giờ giao đúng 18h, hồ sơ, AI sửa ngang, tốt hơn, tệ hơn và giữ nguyên.
- Kiểm thử hết giờ dùng đồng hồ mô phỏng. Thêm 1t lúc còn nửa giây, kiểm tra nộp một lần với đúng 1t đã xếp, ba lỗi thiếu lô và điểm null.
- Đối chiếu điểm khi thay AI, nhập dự toán, thay giải trình và nhấp nhanh. Kiểm tra không tăng điểm khi thêm chi phí xe hoặc chuyển hàng tốt sang hỏng. Lần chạy đầu phát hiện dữ liệu thử chuyển xe bỏ thiếu 2t B. Đã sửa cả hai ma trận để giữ đủ hàng, kiểm tra không có lỗi phân bổ và giữ nguyên yêu cầu đơn điệu. Không đổi mốc điểm để làm bài thử đạt.

## 10. Tệp và vị trí cần review

Dòng tính từ 1 ở cây làm việc sau cập nhật. Bảng chỉ liệt kê thay đổi của lượt này.

| Tệp | Vị trí | Nội dung |
|---|---|---|
| [src/registry/logistics_coldchain/scenario.ts](src/registry/logistics_coldchain/scenario.ts) | LOGISTICS_COLDCHAIN_SCENARIO 46, 61, 78, 95 | Khai báo giờ lưu bãi và giờ trễ chuyến sau của từng lô |
| [src/types/mission.ts](src/types/mission.ts) | CargoLot 41, LogisticsScenario 77, LogisticsEvaluationResult 121–153 | Kiểu dữ liệu nghiệp vụ, điểm nullable, kiểm toán lô |
| [src/engine/MissionEvaluators.ts](src/engine/MissionEvaluators.ts) | validTons 44, computeLogisticsPassiveTotals 49, auditAllocation 169–269, percent 275, operationalMetrics 280–298, evaluateLogisticsMission 302–535 | Kiểm tra ma trận, tiền, hạn, tỷ lệ và kết quả riêng. Đánh giá AI nghiệp vụ từ 446, trả performance ở 506 |
| [src/components/missions/LogisticsDispatchBoard.tsx](src/components/missions/LogisticsDispatchBoard.tsx) | handleFinalizeSubmit 197–213, submitOnTimeout 215–220, sổ tay 243, dự toán và vận hành 461–481 | Giữ callback hết giờ ổn định, cập nhật phân bổ, nhãn tiền và hướng dẫn |
| [src/components/missions/TruckSlotCard.tsx](src/components/missions/TruckSlotCard.tsx) | TruckSlotCard 198–200 | Hiển thị đơn giá theo xe hoặc tấn từ scenario |
| [src/components/missions/MissionDebrief.tsx](src/components/missions/MissionDebrief.tsx) | formatPercent 33, renderAiVerdictBanner 64, LogisticsAuditDetails 126–247, MissionDebrief 483–484 và 541 | Điểm mới, bảo quản, giao hàng, tổng chi phí, giải thích AI và điều kiện hợp lệ |
| [tests/unit/logisticsEvaluator.test.ts](tests/unit/logisticsEvaluator.test.ts) | 174 | Sửa câu giải trình mẫu sai về AI quá tải, giữ kỳ vọng kiểm thử |
| [tests/unit/logisticsPerformance.test.ts](tests/unit/logisticsPerformance.test.ts) | Tệp mới, ca tham chiếu 21, 190 tổ hợp 47, B/C 78, dữ liệu lỗi 93, phí 111, AI 120, đơn điệu 143, dự toán 168, hồ sơ 174 | 16 bài kiểm thử |
| [tests/integration/logisticsFlow.test.tsx](tests/integration/logisticsFlow.test.tsx) | 95–100, 178–209, 211 trở đi | Kiểm tra điểm, tỷ lệ thực tế, tổng chi phí, trạng thái không hợp lệ, hết giờ |
| LOGISTICS_FORMULA_UPDATE_REPORT.md | Tệp mới | Báo cáo này |

## 11. Giả định và giới hạn còn tồn tại

- Mức 40t khả thi và tổng 106,5 triệu được kiểm chứng cho dữ kiện hiện tại. Khi đổi tải, giá hoặc lịch phải kiểm chứng lại hai ma trận tham chiếu và các nhãn kịch bản. Không có bộ giải tối ưu động.
- Kho có thể giữ đồng thời A ở 0°C và C ở −18°C với sức chứa chung 15t. Không mô phỏng giới hạn từng vùng nhiệt. Bãi không giới hạn tải và không tính phí riêng. Không phát sinh phí vận chuyển sáng ngoài dữ liệu hiện có.
- Lô B còn tốt trên xe chiều được tính đúng hạn. C lưu kho đến sáng vẫn trong hạn. Không suy ra lịch khác từ chuỗi hiển thị. Quá hạn B ngoài bãi được kiểm toán khi nộp, không phát cảnh báo sai nhiệt độ khi xếp để giữ tình huống AI ban đầu.
- Kiểm toán sai dữ liệu có thể bỏ ô lỗi và tạm tính phần còn lại. Không dùng tổng tạm tính để xếp hạng hiệu suất. Kiểm tra 190 tổ hợp áp dụng cho số tấn nguyên, không phải toàn bộ ma trận có thể có của ba lô.
- Phương án không hợp lệ vẫn có thể tạo hồ sơ hướng nghiệp theo cơ chế cũ. Đây là hệ quả của việc giữ nguyên luồng hồ sơ. Kết quả đối chiếu 776 lượt xác nhận các trường số trên tập kiểm tra, không phải chứng minh cho mọi đầu vào bất thường.
- Phạm vi kiểm tra trình duyệt là Chrome headless với hai chiều rộng giả lập. Không kiểm tra thiết bị di động vật lý hay các trình duyệt khác.
