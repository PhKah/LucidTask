# Nhóm H – Chuẩn hóa bài điều phối Logistics

Khánh có thể đối chiếu nhanh ở mục 5. Cả năm phương án khớp các giá trị dự kiến. Mức thấp nhất vẫn là **106,5 triệu đồng**, đạt 100/100.

## 1. Vấn đề cũ

Lời giải dùng 0°C cho cá hồi và −18°C cho thủy sản trong cùng một kho, dù bài không thiết lập hai ngăn riêng. Kiểm tra giao nhau giữa các khoảng nhiệt độ cũng chưa chứng minh mọi lô dùng chung một nhiệt độ được. Hạn 36 giờ dễ khiến học sinh nhầm giữa thời gian chờ, thời gian trễ và điều kiện bảo quản.

## 2. Dữ kiện trước và sau

| Nội dung | Trước | Sau |
|---|---|---|
| A, 18 tấn | Cá hồi tươi | Bơ sữa nhập khẩu |
| Bảo quản A | 0°C đến +4°C, hạn 36 giờ | Mát +2°C đến +4°C hoặc đông −25°C đến −10°C, bỏ hạn 36 giờ |
| Mất giá trị mỗi tấn A | 250 triệu | 200 triệu |
| Tổng giá trị A | 4,5 tỷ | 3,6 tỷ đồng |
| Hạn và phạt A | 18:00 hôm nay, 3 triệu đồng/tấn/giờ | Giữ nguyên |
| Kho HP, 15 tấn | −18°C đến 0°C | −18°C trở xuống, chạy ở −18°C |
| Xe chiều | 0°C đến +4°C | Giữ dải cũ, chạy ở +4°C |
| Bãi | Chờ 13 giờ | Ghi rõ không làm lạnh, vẫn chờ 13 giờ |

## 3. Căn cứ chọn bơ sữa

Theo thông số nhóm chốt cho mô phỏng, bơ có hai chế độ bảo quản tách biệt. +4°C nằm trong dải mát của A và dải +2°C đến +8°C của B. −18°C nằm trong dải đông của A và đạt yêu cầu của C. Ví dụ, 0°C không thuộc chế độ nào của A. Học sinh không chỉnh nhiệt độ.

| Lô | 20ft | Van 1 | Van 2 | Van 3 | Kho | Bãi 13 giờ |
|---|---|---|---|---|---|---|
| A | Có | Có | Có | Có | Có | Không |
| B | Có | Có | Có | Có | Không | Không |
| C | Không | Không | Không | Không | Có | Không |

Bãi không làm lạnh nên A và C nhận cảnh báo nhiệt độ. B nhận cảnh báo thời gian vì 13 giờ vượt giới hạn 12 giờ. Đơn giá, giới hạn và quy tắc mất toàn bộ giá trị phần vi phạm là giả định của đề. Không suy ra thực phẩm hỏng tức thì ngoài đời hay dùng các mức này thay hướng dẫn bảo quản của nhà sản xuất.

## 4. Thời gian, tài chính và điểm

Điều phối lúc 14:30. Xe đi lúc 15:00, đến 17:30 hoặc 18:00 đều đúng hạn A. Từ 14:30 đến khi chuyến tăng cường đi lúc 03:30 sáng mai là 13 giờ. Từ hạn 18:00 đến khi giao lúc 06:00 sáng mai là 12 giờ.

- Tính riêng từng phần trên mỗi xe, trong kho và ngoài bãi. Hàng hỏng mất số tấn × đơn giá. Vi phạm nhiều điều kiện cũng chỉ tính một lần.
- Chỉ hàng còn tốt giao trễ mới chịu phạt bằng số tấn × số giờ trễ × mức phạt. Mỗi tấn A trên xe mất 0, trong kho mất 36, ngoài bãi mất 200 triệu.
- Thiệt hại = mất giá trị hàng hỏng + phạt trễ. Tổng chi phí = thiệt hại + phí xe đã dùng + phí kho.
- Với phân bổ hợp lệ, làm tròn một lần sau khi cộng 50 × 106,5/tổng chi phí (triệu đồng) + 35 × tấn còn tốt/42 + 15 × tấn tốt đúng hạn/40. Từng tỷ lệ giới hạn trong [0, 1]. Phân bổ sai không có điểm hiệu quả.

## 5. Đối chiếu độc lập

Đơn vị tiền là triệu đồng. Cả năm dùng đủ xe (6 + 3 × 3,5 = 16,5), kho tính 1,5 mỗi tấn và chứa cả 10 tấn C.

| Phương án | Thiệt hại | Vận hành | Tổng | Tốt / đúng hạn (tấn) | Điểm trước làm tròn → kết quả |
|---|---:|---:|---:|---:|---:|
| Chở 16 A + 14 B, kho 2 A | 2 × 36 = 72 | 34,5 | 106,5 | 42 / 40 | 100 |
| Tham khảo, bãi 2 B | 2 × 80 = 160 | 31,5 | 191,5 | 40 / 40 | 76,14 → 76 |
| Bãi 2 A | 2 × 200 = 400 | 31,5 | 431,5 | 40 / 40 | 60,67 → 61 |
| Bãi 1 A, kho 1 A | 200 + 36 = 236 | 33 | 269 | 41 / 40 | 68,96 → 69 |
| Bãi 2 A + 2 B, kho 1 A | 400 + 160 + 36 = 596 | 33 | 629 | 38 / 37 | 54,01 → 54 |

**Kiểm tra tối ưu.** Tính riêng bằng JavaScript ngoài bộ đánh giá, duyệt 109.285 tổ hợp nguyên tấn theo số xe 20ft (0–1), số Van (0–3), lượng A, B trên xe và A, C trong kho, giới hạn theo tải, sức chứa và khối lượng từng lô. Phần dư ra bãi. B trong kho chỉ tốn thêm phí so với bãi, C trên xe cũng mất giá trị như ở bãi nên có thể bỏ hai lựa chọn đó khi tìm giá thấp nhất. Có tính cả các cấu hình trả phí xe dư. Giá thấp nhất là 106,5 và đạt được với phân bổ đầu bảng.

Cận dưới chi phí cũng áp dụng cho khối lượng lẻ. Mỗi tấn C tốn ít nhất 1,5 triệu (kho). Trong 32 tấn A và B, ít nhất 2 tấn phải chờ, mỗi tấn chờ tốn ít nhất 37,5 triệu (A trong kho gồm phạt và phí). Dùng đủ xe thì tổng ít nhất 15 + 2 × 37,5 + 16,5 = 106,5. Bớt bất kỳ xe nào khiến ít nhất 7 tấn A và B phải chờ, riêng chi phí này đã vượt 106,5.

## 6. Kiểm thử

- 18 ô phân bổ, 190 cách chia 18 tấn A thành đúng hạn, trễ, hỏng theo tấn nguyên, kể cả quá tải. Kiểm tra tách tiền phạt, thiệt hại và sai số dự toán.
- Kiểm tra thiếu hàng, ô sai, tổng sai, quá tải xe và kho, sáu hoán vị Van, hồ sơ và xếp hạng. Hồi quy C–G và QA qua toàn bộ bộ kiểm thử hiện có.
- Phiên cũ chỉ lưu dữ kiện, ứng dụng tính lại và đối chiếu điểm. Test mới xác nhận điểm cũ 53 bị loại khi tính lại thành 54, QA vẫn còn. Giữ bản ghi khớp điểm theo cơ chế F, không xóa toàn phiên. Không lưu tên hàng trong bản ghi.
- Chrome headless với bản production cục bộ ở 1366×800 và 360×800 giả lập cảm ứng. Mở đề, bỏ qua hướng dẫn tự động, mở sổ tay, xem tích lũy ba gợi ý, xếp đủ 42 tấn, nhập 72, nộp, kiểm tra 100/100 và mở lời giải có 400 triệu. Không thấy tràn ngang toàn trang tại các điểm đo. Các bước hướng dẫn, cảnh báo và luồng sau nhiệm vụ được kiểm tra thêm bằng jsdom.

## 7. Kết quả thực chạy

- `npm.cmd run test -- --maxWorkers=3` và `npm.cmd run test:coverage -- --maxWorkers=3` đều đạt 159/159 trong 18 tệp. Lượt đầu trước khi sửa hai tổng tiền cũ đạt 154/156. Đã cập nhật kỳ vọng và thêm ba bài.
- V8 theo cấu hình dự án đo MissionEvaluators và TelemetryBus. Dòng 98,77% (322/326), câu lệnh 98,91% (366/370), nhánh 96,73% (355/367), hàm 100% (84/84). Riêng MissionEvaluators đạt 100% dòng và 96,88% nhánh.
- `npm.cmd run type-check`, `npm.cmd run build` và `git diff --check` đạt.

## 8. Tệp thay đổi

- `src/registry/logistics_coldchain/scenario.ts`, `src/types/mission.ts`, `src/engine/MissionEvaluators.ts`
- Trong `src/components/missions/` gồm `LogisticsDispatchBoard.tsx`, `TruckSlotCard.tsx`, `MissionDebrief.tsx`, `useHints.tsx`
- `tests/integration/logisticsFlow.test.tsx`
- Trong `tests/unit/` gồm `careerSessionStorage.test.ts`, `groupG.test.ts`, `logisticsEvaluator.test.ts`, `logisticsPerformance.test.ts`, `scoring.test.ts`
- Báo cáo mới `LUCIDTASK_DEMO_V2_GROUP_H_REPORT.md`

## 9. Giới hạn

Chưa thử điện thoại thật, Safari hoặc Firefox. Chrome chỉ chạy phương án tối ưu, các phương án còn lại kiểm tra bằng mã. Bản build thiếu favicon /vite.svg mà index.html tham chiếu. Đã bỏ qua yêu cầu biểu tượng này khi thử Chrome, giữ nguyên mã ngoài phạm vi H. Coverage không đại diện toàn giao diện.

## 10. Nội dung giữ nguyên

B vẫn 14 tấn × 80 triệu, C vẫn 10 tấn × 120 triệu. Giữ hạn giao, bảo quản B/C, tải trọng, số lượng, tên và phí xe, sức chứa và phí kho, bối cảnh và lịch. Giữ bố cục, thanh công cụ, hướng dẫn tự động, ba cấp gợi ý, lưu phiên, trọng số, QA, Big Five, RIASEC, thuật toán hướng nghiệp, Blind Matching và báo cáo phụ huynh. Không sửa báo cáo lịch sử.

## 11. Git

Nhánh `feat/duc-career-demo-v2`, HEAD `a02c4f169d4202315f978df103371eb32912bc87`. Ban đầu sạch. Cuối phiên có 13 tệp sửa chưa stage và báo cáo mới chưa theo dõi. Không đổi nhánh, add, commit, push, merge, rebase, tạo PR hay deploy.
